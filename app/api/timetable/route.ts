import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { getAllCourses, type Course } from "@/lib/courses";
import { hasConflict, parseScheduleTimes } from "@/lib/schedule";

const TimetableRequestSchema = z.object({
  request: z
    .string()
    .trim()
    .min(1, "조건을 입력해 주세요.")
    .max(300, "조건은 최대 300자까지 입력할 수 있습니다."),
  dept: z.string().nullable().optional(),
  maxCredits: z.number().int().min(1).max(24).optional().default(18),
});

const AiTimetableSchema = z.object({
  title: z.string().describe("시간표 별명 (예: 금요일 해방 시간표)"),
  summary: z.string().describe("시간표 특징 한 줄 요약"),
  courses: z
    .array(
      z.object({
        id: z.number().int().describe("후보 목록에 있는 강좌 id"),
        reason: z.string().describe("이 강좌를 고른 이유 한 줄 (친근한 해요체)"),
      })
    )
    .min(1),
});

interface ValidationResult {
  validCourses: { course: Course; reason: string }[];
  issues: string[];
  totalCredits: number;
}

function validateSelection(
  picked: { id: number; reason: string }[],
  candidateMap: Map<number, Course>,
  maxCredits: number
): ValidationResult {
  const validCourses: { course: Course; reason: string }[] = [];
  const issues: string[] = [];
  const seenNames = new Set<string>();
  let totalCredits = 0;

  for (const item of picked) {
    const course = candidateMap.get(item.id);
    if (!course) {
      issues.push(`후보 목록에 없는 강좌 ID(${item.id})가 포함되었습니다.`);
      continue;
    }

    if (seenNames.has(course.name)) {
      issues.push(`"${course.name}" 과목의 다른 분반이 중복 선택되었습니다.`);
      continue;
    }

    const conflictWith = validCourses.find((v) =>
      hasConflict(v.course.scheduleTimes, course.scheduleTimes)
    );
    if (conflictWith) {
      issues.push(
        `"${course.name}" 강좌가 "${conflictWith.course.name}" 강좌와 시간이 겹칩니다.`
      );
      continue;
    }

    if (totalCredits + course.credits > maxCredits) {
      issues.push(
        `"${course.name}"(${course.credits}학점) 추가 시 목표 학점(${maxCredits}학점)을 초과합니다.`
      );
      continue;
    }

    seenNames.add(course.name);
    totalCredits += course.credits;
    validCourses.push({ course, reason: item.reason });
  }

  return { validCourses, issues, totalCredits };
}

export async function POST(req: Request) {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return Response.json(
      {
        error:
          "Google Gemini API 키가 설정되지 않았습니다. .env.local의 GOOGLE_GENERATIVE_AI_API_KEY를 확인해 주세요.",
      },
      { status: 503 }
    );
  }

  let parsedBody: z.infer<typeof TimetableRequestSchema>;
  try {
    const raw = await req.json();
    const result = TimetableRequestSchema.safeParse(raw);
    if (!result.success) {
      return Response.json(
        { error: result.error.issues[0]?.message ?? "요청 형식이 올바르지 않습니다." },
        { status: 400 }
      );
    }
    parsedBody = result.data;
  } catch {
    return Response.json(
      { error: "요청 본문(JSON)을 읽을 수 없습니다." },
      { status: 400 }
    );
  }

  try {
    const allCourses = await getAllCourses();
    const dept = parsedBody.dept?.trim() || null;

    const majorCandidates = allCourses.filter((c) => {
      const isLiberalArts = c.college === "교양" || c.category.includes("교양");
      if (dept) return c.department === dept && !isLiberalArts;
      return !isLiberalArts;
    });
    const liberalCandidates = allCourses.filter(
      (c) => c.college === "교양" || c.category.includes("교양")
    );

    const candidates = [
      ...majorCandidates.slice(0, 150),
      ...liberalCandidates.slice(0, 150),
    ];

    if (candidates.length === 0) {
      return Response.json(
        { error: "조건에 맞는 후보 강좌가 없습니다." },
        { status: 404 }
      );
    }

    const candidateMap = new Map<number, Course>(
      candidates.map((c) => [c.id, c])
    );

    const compactCandidates = candidates.map((c) => ({
      id: c.id,
      교과목명: c.name,
      이수구분: c.category,
      학점: c.credits,
      담당교수: c.professor || "-",
      요일시간: c.scheduleTimes || "시간 없음",
      수강인원정원: `${c.enrolled}/${c.capacity}`,
    }));

    const systemPrompt = `당신은 대학생의 수강신청 시간표를 짜주는 AI 도우미입니다.
반드시 아래 규칙을 지키세요:
1. 반드시 제공된 후보 목록에 있는 id만 고르세요. 없는 id를 만들지 마세요.
2. 같은 교과목명(다른 분반)을 중복으로 고르지 마세요.
3. 시간이 겹치지 않게 고르세요. ("시간 없음" 강좌는 겹치지 않습니다.)
4. 총 학점이 ${parsedBody.maxCredits}학점을 넘지 않게 고르세요.
5. reason은 친근한 해요체 한 줄로 작성하세요.`;

    let feedback = "";
    let finalObject: z.infer<typeof AiTimetableSchema> | null = null;
    let finalValidation: ValidationResult | null = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      const prompt = `사용자 조건: "${parsedBody.request}"
목표 학점: 최대 ${parsedBody.maxCredits}학점
${dept ? `선택 학과: ${dept}` : "전체 학과"}
${feedback ? `\n[이전 시도에서 발견된 문제 — 반드시 수정하세요]\n${feedback}\n` : ""}
후보 강좌 목록:
${JSON.stringify(compactCandidates)}`;

      let object: z.infer<typeof AiTimetableSchema>;
      try {
        const res = await generateObject({
          model: google("gemini-3.1-flash-lite"),
          schema: AiTimetableSchema,
          system: systemPrompt,
          prompt,
        });
        object = res.object;
      } catch {
        const fallbackRes = await generateObject({
          model: google("gemini-3.5-flash-lite"),
          schema: AiTimetableSchema,
          system: systemPrompt,
          prompt,
        });
        object = fallbackRes.object;
      }

      const validation = validateSelection(
        object.courses,
        candidateMap,
        parsedBody.maxCredits
      );

      finalObject = object;
      finalValidation = validation;

      if (validation.issues.length === 0) {
        break;
      }

      feedback = validation.issues.join("\n");
    }

    if (!finalObject || !finalValidation) {
      throw new Error("시간표를 생성하지 못했습니다.");
    }

    const selectedIds = new Set(
      finalValidation.validCourses.map((v) => v.course.id)
    );

    return Response.json({
      title: finalObject.title,
      summary: finalObject.summary,
      totalCredits: finalValidation.totalCredits,
      courses: finalValidation.validCourses.map(({ course, reason }) => {
        const slots = parseScheduleTimes(course.scheduleTimes);
        const otherSelected = finalValidation!.validCourses.filter(
          (v) => v.course.id !== course.id
        );

        // 같은 시간대(또는 겹치지 않는 대체 가능 시간)에 들을 수 있는 전공/교양 추천 최대 3개
        const alternatives =
          slots.length > 0
            ? candidates
                .filter((cand) => {
                  if (selectedIds.has(cand.id)) return false;
                  if (cand.name === course.name) return false;
                  const candSlots = parseScheduleTimes(cand.scheduleTimes);
                  if (candSlots.length === 0) return false;
                  // 현재 강좌와 시간대가 겹치면서 다른 선택 강좌와는 안 겹치는 강좌
                  const overlapsCurrent = hasConflict(slots, candSlots);
                  const conflictsOthers = otherSelected.some((o) =>
                    hasConflict(o.course.scheduleTimes, candSlots)
                  );
                  return overlapsCurrent && !conflictsOthers;
                })
                .slice(0, 3)
                .map((alt) => ({
                  id: alt.id,
                  교과목명: alt.name,
                  이수구분: alt.category,
                  학점: alt.credits,
                  담당교수: alt.professor || "-",
                  수강인원: alt.enrolled,
                  정원: alt.capacity,
                }))
            : [];

        return {
          id: course.id,
          교과목명: course.name,
          이수구분: course.category,
          학점: course.credits,
          담당교수: course.professor || "-",
          slots,
          수강인원: course.enrolled,
          정원: course.capacity,
          reason,
          alternatives,
        };
      }),
      warnings: finalValidation.issues,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
    return Response.json(
      { error: `AI 시간표 생성 중 오류가 발생했습니다: ${message}` },
      { status: 502 }
    );
  }
}
