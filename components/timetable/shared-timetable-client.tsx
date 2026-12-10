"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, Check, Copy, Sparkles } from "lucide-react";
import {
  TimetableCourseTable,
  TimetableGrid,
  type TimetableCourseItem,
} from "@/components/timetable/timetable-view";

interface SharedTimetableClientProps {
  title: string;
  totalCredits: number;
  createdAt: string;
  requestText: string;
  courses: TimetableCourseItem[];
}

export function SharedTimetableClient({
  title,
  totalCredits,
  createdAt,
  requestText,
  courses,
}: SharedTimetableClientProps) {
  const [copiedToast, setCopiedToast] = useState(false);

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] px-6 py-8 text-[#0B1C30]">
      <div className="mx-auto max-w-[1160px] space-y-6">
        {/* 상단 정보 카드 */}
        <header className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,41,66,0.05),0_4px_12px_rgba(15,41,66,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <Calendar className="h-5 w-5 text-[#0D9488]" />
                <h1 className="text-[24px] font-bold tracking-tight text-[#0F2942]">
                  {title}
                </h1>
                <span className="rounded-full bg-[#E6F4F1] px-3 py-0.5 text-[12px] font-bold text-[#006A61] tabular-nums">
                  총 {totalCredits}학점
                </span>
              </div>
              <p className="mt-2 text-[13px] text-[#475569]">
                <span className="font-medium text-[#0F2942]">입력 조건:</span>{" "}
                {requestText}
              </p>
            </div>
            <span className="text-[12px] font-medium text-[#64748B] tabular-nums">
              생성일: {createdAt}
            </span>
          </div>
        </header>

        {/* 주간 시간표 그리드 (읽기 전용) */}
        <TimetableGrid courses={courses} />

        {/* 강좌 목록 표 (읽기 전용) */}
        <TimetableCourseTable courses={courses} showReason={false} />

        {/* 하단 버튼 */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/timetable"
            className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-[#0F2942] px-5 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-[#19324B]"
          >
            <Sparkles className="h-4 w-4" />
            나도 AI 시간표 만들기
          </Link>
          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="inline-flex h-10 items-center gap-2 rounded-[8px] border border-[#CBD5E1] bg-white px-5 text-[13px] font-medium text-[#0F2942] transition-colors hover:bg-[#F1F5F9]"
          >
            {copiedToast ? (
              <Check className="h-4 w-4 text-[#0D9488]" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            링크 복사
          </button>
        </div>

        <p className="text-center text-[12px] text-[#64748B]">
          실제 수강신청 가능 여부는 인천대학교 포털에서 확인하세요.
        </p>
      </div>

      {copiedToast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-lg bg-[#0F2942] px-4 py-2.5 text-[13px] font-medium text-white shadow-lg">
          링크를 복사했어요
        </div>
      )}
    </div>
  );
}
