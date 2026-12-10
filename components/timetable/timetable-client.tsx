"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Calendar, Check, Copy, Loader2, RotateCcw, Share2, Sparkles, X } from "lucide-react";
import { Sidebar, type SidebarCollegeNode } from "@/components/dashboard/sidebar";
import {
  TimetableCourseTable,
  TimetableGrid,
  type TimetableCourseItem,
} from "@/components/timetable/timetable-view";

interface TimetableApiResponse {
  title: string;
  summary: string;
  totalCredits: number;
  courses: TimetableCourseItem[];
  warnings: string[];
}

const EXAMPLE_CHIPS = [
  "금요일 공강",
  "오후 수업만",
  "원어강의 1개 포함",
  "전공 x학점, 교양 x학점",
  "1교시 제외",
] as const;

export function TimetableClient({
  colleges,
  departments,
}: {
  colleges: SidebarCollegeNode[];
  departments: string[];
}) {
  const router = useRouter();
  const [dept, setDept] = useState<string>("");
  const [maxCredits, setMaxCredits] = useState<number>(18);
  const [requestText, setRequestText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copiedToast, setCopiedToast] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TimetableApiResponse | null>(null);

  const handleSidebarSelect = (college: string | null, department: string | null) => {
    const params = new URLSearchParams();
    if (college) params.set("college", college);
    if (department) params.set("dept", department);
    const q = params.toString();
    router.push(q ? `/?${q}` : "/");
  };

  const handleChipClick = (chip: string) => {
    setRequestText((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return chip;
      if (trimmed.includes(chip)) return prev;
      return `${trimmed}, ${chip}`;
    });
  };

  const handleGenerate = async () => {
    if (!requestText.trim()) {
      setError("원하는 시간표 조건을 입력해 주세요.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setShareUrl(null);

    try {
      const res = await fetch("/api/timetable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          request: requestText.trim(),
          dept: dept || null,
          maxCredits,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "시간표 생성에 실패했습니다.");
      }

      setResult(data as TimetableApiResponse);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "시간표 생성 중 오류가 발생했습니다."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAndShare = async () => {
    if (!result || isSaving) return;
    setIsSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/timetable/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: result.title,
          request_text: requestText.trim() || result.summary,
          course_ids: result.courses.map((c) => c.id),
          total_credits: result.totalCredits,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "시간표 저장에 실패했습니다.");
      }
      const fullUrl = `${window.location.origin}${data.url}`;
      setShareUrl(fullUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "시간표 저장 중 오류가 발생했습니다."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyShareUrl = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#0B1C30]">
      <Sidebar
        colleges={colleges}
        selectedCollege={null}
        selectedDepartment={null}
        onSelect={handleSidebarSelect}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
      />

      <main
        className={`min-w-[1040px] p-6 transition-[margin] duration-300 ease-in-out ${
          isSidebarCollapsed ? "ml-0" : "ml-[280px]"
        }`}
      >
        <div className="mx-auto max-w-[1160px] space-y-6">
          {/* 헤더 */}
          <header className="border-b border-[#E2E8F0] pb-5 pt-1">
            <div className="flex items-center gap-3">
              <span className="h-7 w-1 shrink-0 rounded-full bg-[#0D9488]" />
              <h1 className="text-[28px] font-bold tracking-tight text-[#0F2942]">
                AI 시간표 메이커
              </h1>
            </div>
            <p className="mt-1.5 pl-4 text-[14px] text-[#64748B]">
              원하는 조건을 입력하면 Gemini가 실제 개설 강좌로 겹치지 않는 시간표를 만들어 드려요.
            </p>
          </header>

          {/* 입력 카드 */}
          <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,41,66,0.05),0_4px_12px_rgba(15,41,66,0.03)]">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="tt-dept"
                  className="mb-1.5 block text-[13px] font-medium text-[#334155]"
                >
                  학과 선택
                </label>
                <select
                  id="tt-dept"
                  value={dept}
                  onChange={(e) => setDept(e.target.value)}
                  className="h-10 w-full rounded-[8px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-medium text-[#0F2942] focus:border-[#0F2942] focus:outline-none"
                >
                  <option value="">전체 학과</option>
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="tt-credits"
                  className="mb-1.5 block text-[13px] font-medium text-[#334155]"
                >
                  목표 학점
                </label>
                <select
                  id="tt-credits"
                  value={maxCredits}
                  onChange={(e) => setMaxCredits(Number(e.target.value))}
                  className="h-10 w-full rounded-[8px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-medium text-[#0F2942] tabular-nums focus:border-[#0F2942] focus:outline-none"
                >
                  {Array.from({ length: 13 }, (_, i) => i + 12).map((c) => (
                    <option key={c} value={c}>
                      최대 {c}학점
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="tt-request"
                className="mb-1.5 block text-[13px] font-medium text-[#334155]"
              >
                시간표 조건
              </label>
              <textarea
                id="tt-request"
                rows={3}
                maxLength={300}
                value={requestText}
                onChange={(e) => setRequestText(e.target.value)}
                placeholder="예) 전공 3개, 교양 2개, 월·금 공강, 오전 9시 수업은 빼 줘"
                className="w-full rounded-[8px] border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-[13px] text-[#0B1C30] placeholder:text-[#64748B] focus:border-[#0F2942] focus:bg-white focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {EXAMPLE_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleChipClick(chip)}
                      className="rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1 text-[12px] font-medium text-[#334155] transition-colors hover:border-[#0D9488] hover:bg-[#E6F4F1] hover:text-[#006A61]"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
                <span className="text-[12px] text-[#64748B] tabular-nums">
                  {requestText.length} / 300자
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-3">
              {isLoading && (
                <span className="flex items-center gap-2 text-[13px] font-medium text-[#0D9488]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Gemini가 시간표를 짜고 있어요
                </span>
              )}
              <button
                type="button"
                disabled={isLoading}
                onClick={() => void handleGenerate()}
                className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-[#0F2942] px-5 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-[#19324B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                시간표 만들기
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-[#FEE2E2] bg-[#FEF2F2] px-4 py-3 text-[13px] font-medium text-[#BA1A1A]">
                {error}
              </div>
            )}
          </section>

          {/* 결과 영역 */}
          {result && (
            <div className="space-y-6">
              {/* 결과 상단 요약 */}
              <section className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,41,66,0.05),0_4px_12px_rgba(15,41,66,0.03)]">
                <div>
                  <div className="flex items-center gap-2.5">
                    <Calendar className="h-5 w-5 text-[#0D9488]" />
                    <h2 className="text-[20px] font-bold text-[#0F2942]">
                      {result.title}
                    </h2>
                    <span className="rounded-full bg-[#E6F4F1] px-3 py-0.5 text-[12px] font-bold text-[#006A61] tabular-nums">
                      총 {result.totalCredits}학점
                    </span>
                  </div>
                  <p className="mt-1.5 text-[14px] text-[#475569]">
                    {result.summary}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => void handleGenerate()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#CBD5E1] bg-white px-3.5 text-[13px] font-medium text-[#0F2942] transition-colors hover:bg-[#F1F5F9] disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    다시 만들기
                  </button>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => void handleSaveAndShare()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[#0D9488] px-3.5 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-[#006A61] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSaving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Share2 className="h-3.5 w-3.5" />
                    )}
                    저장하고 공유하기
                  </button>
                </div>
              </section>

              {/* warnings 안내 박스 */}
              {result.warnings.length > 0 && (
                <div className="rounded-[12px] border border-[#FDE68A] bg-[#FFFBEB] p-4 text-[13px] text-[#92400E]">
                  <div className="flex items-center gap-2 font-bold">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>일부 조건 조정이 필요해 아래 강좌가 제외되었어요</span>
                  </div>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {result.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 주간 시간표 그리드 (재사용 컴포넌트) */}
              <TimetableGrid courses={result.courses} />

              {/* 강좌 목록 표 (재사용 컴포넌트) */}
              <TimetableCourseTable courses={result.courses} showReason />

              <p className="text-center text-[12px] text-[#64748B]">
                실제 수강신청 가능 여부는 인천대학교 포털에서 확인하세요.
              </p>
            </div>
          )}
        </div>
      </main>
      {/* 공유 링크 모달 */}
      {shareUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-[12px] border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold text-[#0F2942]">
                시간표가 저장되었어요
              </h3>
              <button
                type="button"
                onClick={() => setShareUrl(null)}
                aria-label="닫기"
                className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F2942]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1.5 text-[13px] text-[#475569]">
              아래 링크를 복사해 친구에게 공유하거나 나중에 다시 볼 수 있어요.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="h-9 flex-1 rounded-[8px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-[13px] text-[#0F2942] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void handleCopyShareUrl()}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[8px] bg-[#0F2942] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#19324B]"
              >
                {copiedToast ? (
                  <Check className="h-3.5 w-3.5 text-[#5EEAD4]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                링크 복사
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 복사 완료 토스트 */}
      {copiedToast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-lg bg-[#0F2942] px-4 py-2.5 text-[13px] font-medium text-white shadow-lg">
          링크를 복사했어요
        </div>
      )}
    </div>
  );
}
