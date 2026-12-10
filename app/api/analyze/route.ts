import { streamText } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { buildAnalysisSummary } from "@/lib/analysis-data";

const AnalyzeRequestSchema = z.object({
  college: z.string().nullable().optional(),
  dept: z.string().nullable().optional(),
});

const SYSTEM_PROMPT = `당신은 수강신청을 앞둔 대학생에게 강좌 데이터를 쉽게 설명해 주는 친절한 선배입니다.
반드시 제공된 JSON 데이터의 수치와 강좌만 근거로 작성하고, 선수과목·추천 학년·수업 난이도·강의 평가처럼 데이터에 없는 내용은 절대 만들지 마세요.

[말투와 표현 규칙]
- 학생에게 말하듯 친근한 해요체를 사용하세요. 한 문장은 짧게, 한 항목은 1~2줄로 작성하세요.
- 행정 용어(학습권 보장, 교육과정 개편, 강의 부담, 정원 현실화 등)는 절대 쓰지 마세요.
- 핵심 숫자는 **굵게** 표시하고, 비교하는 내용은 문단 대신 표로 정리하세요.
- 섹션 제목 앞에만 이모지 1개를 붙이고, 본문에는 이모지를 쓰지 마세요.
- 교수별 강의 수 비교와 학교·학과에 대한 개선 제안 섹션은 넣지 마세요.
- 전체 분량은 A4 1쪽 안팎으로 간결하게 작성하세요.

[출력 형식 — 아래 순서와 제목을 정확히 지키세요]
# 📘 {범위 이름} {학기} 수강 가이드
> 한 줄 요약: 이번 학기 이 학과(대학) 수업의 특징을 한 문장으로 요약해요.

## 📊 숫자로 보는 이번 학기
| 개설 강좌 | 총 수강인원 | 원어강의 |
| --- | --- | --- |
(표 한 줄로 정리)

## 📚 어떤 수업이 열리나요?
- 이수구분별 강좌 수를 표로 정리하고, 특징을 1~2줄로 설명해요.
- 학점·수업방법이 한 가지뿐이면 "모든 수업이 3학점 대면 강의예요"처럼 한 줄로 끝내세요.

## 🗓️ 시간표 짤 때 참고하세요
- 수업이 몰린 요일·시간대와 적은 요일·시간대를 표나 짧은 목록으로 보여주세요.
- 공강을 만들기 쉬운 요일처럼 데이터로 바로 말할 수 있는 팁만 쓰세요.

## 🔥 인기 강좌 (수강신청 경쟁 예상)
| 교과목명 | 담당교수 | 요일/시간 | 수강인원/정원 |
| --- | --- | --- | --- |
(수강율 상위 5개. 수강율(%)은 표에서 빼고 '수강인원/정원'으로 표시. 정원이 10명 미만인 강좌는 교과목명 옆에 "(소규모)"를 붙이세요.)

## 🙂 여유 있는 강좌
| 교과목명 | 담당교수 | 요일/시간 | 수강인원/정원 |
| --- | --- | --- | --- |
(수강율 하위 5개. 수강율(%)은 표에서 빼고 '수강인원/정원'으로 표시. 정원이 10명 미만인 강좌는 교과목명 옆에 "(소규모)"를 붙이세요.)

## 💡 수강신청 팁
- 위 데이터에 근거한 팁 3개만, 각각 한 줄로 작성하세요.`;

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

  let parsedBody: z.infer<typeof AnalyzeRequestSchema>;
  try {
    const raw = await req.json();
    const result = AnalyzeRequestSchema.safeParse(raw);
    if (!result.success) {
      return Response.json(
        { error: "요청 형식이 올바르지 않습니다. (college, dept 확인)" },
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
    const summary = await buildAnalysisSummary({
      college: parsedBody.college,
      dept: parsedBody.dept,
    });

    const result = streamText({
      model: google("gemini-3.1-flash-lite"),
      system: SYSTEM_PROMPT,
      prompt: `다음은 "${summary.scopeName}" (${summary.semester}) 교과목 현황 요약 데이터입니다. 이를 바탕으로 학생용 수강 가이드를 작성해 주세요.\n\n${JSON.stringify(summary, null, 2)}`,
    });

    return result.toUIMessageStreamResponse();
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
    return Response.json(
      {
        error: `AI 강의 분석 생성 중 오류가 발생했습니다: ${message}`,
      },
      { status: 502 }
    );
  }
}
