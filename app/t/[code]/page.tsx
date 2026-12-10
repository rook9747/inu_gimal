import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAllCourses } from "@/lib/courses";
import { parseScheduleTimes } from "@/lib/schedule";
import { SharedTimetableClient } from "@/components/timetable/shared-timetable-client";

interface SharedPageProps {
  params: Promise<{ code: string }>;
}

async function fetchTimetableByCode(code: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("timetables")
    .select("*")
    .eq("share_code", code)
    .maybeSingle();

  if (error || !data) return null;
  return data as {
    id: string;
    share_code: string;
    title: string;
    request_text: string;
    course_ids: number[];
    total_credits: number;
    created_at: string;
  };
}

export async function generateMetadata({
  params,
}: SharedPageProps): Promise<Metadata> {
  const { code } = await params;
  const timetable = await fetchTimetableByCode(code);
  const pageTitle = timetable
    ? `${timetable.title} · INU AI 시간표`
    : "시간표를 찾을 수 없어요 · INU AI 시간표";

  return {
    title: pageTitle,
    openGraph: {
      title: pageTitle,
      description: timetable?.request_text ?? "인천대학교 AI 시간표 공유",
    },
  };
}

async function SharedTimetableLoader({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const timetable = await fetchTimetableByCode(code);

  if (!timetable) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FA] px-6 text-center">
        <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-8 shadow-sm">
          <h1 className="text-[20px] font-bold text-[#0F2942]">
            시간표를 찾을 수 없어요
          </h1>
          <p className="mt-2 text-[13px] text-[#64748B]">
            공유 링크가 잘못되었거나 삭제된 시간표입니다.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex h-9 items-center rounded-[8px] bg-[#0F2942] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#19324B]"
          >
            메인으로 돌아가기
          </Link>
        </div>
      </div>
    );
  }

  const allCourses = await getAllCourses();
  const courseMap = new Map(allCourses.map((c) => [c.id, c]));

  const matchedCourses = (timetable.course_ids ?? [])
    .map((id) => courseMap.get(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .map((c) => ({
      id: c.id,
      교과목명: c.name,
      이수구분: c.category,
      학점: c.credits,
      담당교수: c.professor || "-",
      slots: parseScheduleTimes(c.scheduleTimes),
      수강인원: c.enrolled,
      정원: c.capacity,
    }));

  const formattedDate = new Date(timetable.created_at).toLocaleDateString(
    "ko-KR",
    {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }
  );

  return (
    <SharedTimetableClient
      title={timetable.title}
      totalCredits={timetable.total_credits}
      createdAt={formattedDate}
      requestText={timetable.request_text}
      courses={matchedCourses}
    />
  );
}

export default function SharedTimetablePage({ params }: SharedPageProps) {
  return (
    <Suspense fallback={null}>
      <SharedTimetableLoader params={params} />
    </Suspense>
  );
}
