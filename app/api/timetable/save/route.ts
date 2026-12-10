import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

const SaveTimetableSchema = z.object({
  title: z.string().trim().min(1).max(100),
  request_text: z.string().trim().min(1).max(300),
  course_ids: z.array(z.number().int().positive()).min(1).max(12),
  total_credits: z.number().int().min(0).max(30),
});

// 0, O, 1, l 제외한 영문 소문자 + 숫자
const SHARE_CHARS = "23456789abcdefghijkmnopqrstuvwxyz";

function generateShareCode(): string {
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += SHARE_CHARS[Math.floor(Math.random() * SHARE_CHARS.length)];
  }
  return code;
}

export async function POST(req: Request) {
  let parsed: z.infer<typeof SaveTimetableSchema>;
  try {
    const raw = await req.json();
    const res = SaveTimetableSchema.safeParse(raw);
    if (!res.success) {
      return Response.json(
        { error: res.error.issues[0]?.message ?? "요청 형식이 올바르지 않습니다." },
        { status: 400 }
      );
    }
    parsed = res.data;
  } catch {
    return Response.json(
      { error: "요청 본문(JSON)을 읽을 수 없습니다." },
      { status: 400 }
    );
  }

  try {
    const supabase = createAdminClient();

    // 실제 교과목 테이블에 존재하는 course_ids인지 확인
    const { data: existingCourses, error: checkError } = await supabase
      .from("time")
      .select("*")
      .in("순번", parsed.course_ids);

    if (checkError) {
      throw new Error(checkError.message);
    }

    const existingIds = new Set(
      ((existingCourses ?? []) as unknown as { 순번: number }[]).map(
        (r) => r.순번
      )
    );
    const missing = parsed.course_ids.filter((id) => !existingIds.has(id));
    if (missing.length > 0) {
      return Response.json(
        { error: `존재하지 않는 강좌 ID가 포함되어 있습니다: ${missing.join(", ")}` },
        { status: 400 }
      );
    }

    // 중복 시 share_code 재생성 (최대 5회)
    for (let attempt = 0; attempt < 5; attempt++) {
      const shareCode = generateShareCode();
      const { error: insertError } = await supabase.from("timetables").insert({
        share_code: shareCode,
        title: parsed.title,
        request_text: parsed.request_text,
        course_ids: parsed.course_ids,
        total_credits: parsed.total_credits,
      });

      if (!insertError) {
        return Response.json({
          shareCode,
          url: `/t/${shareCode}`,
        });
      }

      if (insertError.code !== "23505") {
        throw new Error(insertError.message);
      }
    }

    throw new Error("공유 코드 생성에 실패했습니다. 다시 시도해 주세요.");
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
    return Response.json(
      { error: `시간표 저장 중 오류가 발생했습니다: ${message}` },
      { status: 500 }
    );
  }
}
