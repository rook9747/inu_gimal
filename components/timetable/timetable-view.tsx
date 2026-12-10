"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Download, X } from "lucide-react";
import type { ScheduleSlot } from "@/lib/schedule";

export interface AlternativeCourseItem {
  id: number;
  교과목명: string;
  이수구분: string;
  학점: number;
  담당교수: string;
  수강인원: number;
  정원: number;
}

export interface TimetableCourseItem {
  id: number;
  교과목명: string;
  이수구분: string;
  학점: number;
  담당교수: string;
  slots: ScheduleSlot[];
  수강인원: number;
  정원: number;
  reason?: string;
  alternatives?: AlternativeCourseItem[];
}

const DAYS = ["월", "화", "수", "목", "금", "토"] as const;
const START_HOUR = 9;
const END_HOUR = 21;
const TOTAL_SLOTS = (END_HOUR - START_HOUR) * 2;
const SLOT_HEIGHT = 28;

const BLOCK_COLORS = [
  "#0F2942",
  "#0D9488",
  "#3B82A6",
  "#5B6ABF",
  "#D9822B",
  "#047857",
  "#4338CA",
  "#64748B",
] as const;

function timeToSlotIndex(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number.parseInt(hStr, 10);
  const m = Number.parseInt(mStr, 10);
  return (h - START_HOUR) * 2 + m / 30;
}

export function TimetableGrid({ courses }: { courses: TimetableCourseItem[] }) {
  const unscheduledCourses = courses.filter((c) => c.slots.length === 0);

  const handleDownloadImage = () => {
    const scale = 2;
    const width = 960;
    const headerH = 44;
    const rowH = 26;
    const timeColW = 68;
    const dayColW = (width - timeColW) / DAYS.length;
    const height = headerH + TOTAL_SLOTS * rowH + 24;

    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.scale(scale, scale);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width, height);

    // 요일 헤더 배경
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, width, headerH);
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, headerH);
    ctx.lineTo(width, headerH);
    ctx.stroke();

    ctx.font = "600 13px 'Noto Sans KR', sans-serif";
    ctx.fillStyle = "#64748B";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("시간", timeColW / 2, headerH / 2);

    DAYS.forEach((day, i) => {
      const x = timeColW + i * dayColW;
      ctx.fillStyle = "#0F2942";
      ctx.font = "700 13px 'Noto Sans KR', sans-serif";
      ctx.fillText(day, x + dayColW / 2, headerH / 2);

      ctx.strokeStyle = "#E2E8F0";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, headerH + TOTAL_SLOTS * rowH);
      ctx.stroke();
    });

    // 시간 눈금 및 라벨
    for (let idx = 0; idx <= TOTAL_SLOTS; idx++) {
      const y = headerH + idx * rowH;
      const isHour = idx % 2 === 0;
      ctx.strokeStyle = isHour ? "#E2E8F0" : "#F1F5F9";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();

      if (isHour && idx < TOTAL_SLOTS) {
        const hour = START_HOUR + Math.floor(idx / 2);
        ctx.fillStyle = "#475569";
        ctx.font = "500 11px 'Noto Sans KR', sans-serif";
        ctx.textAlign = "right";
        ctx.textBaseline = "top";
        ctx.fillText(`${String(hour).padStart(2, "0")}:00`, timeColW - 8, y + 4);
      }
    }

    // 강좌 블록
    courses.forEach((course, courseIdx) => {
      const color = BLOCK_COLORS[courseIdx % BLOCK_COLORS.length];
      course.slots.forEach((slot) => {
        const dayIdx = DAYS.indexOf(slot.day as (typeof DAYS)[number]);
        if (dayIdx === -1) return;

        const startIdx = Math.max(0, timeToSlotIndex(slot.start));
        const endIdx = Math.min(TOTAL_SLOTS, timeToSlotIndex(slot.end));
        const span = Math.max(1, endIdx - startIdx);

        const bx = timeColW + dayIdx * dayColW + 4;
        const by = headerH + startIdx * rowH + 2;
        const bw = dayColW - 8;
        const bh = span * rowH - 4;

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 6);
        ctx.fill();

        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.font = "700 12px 'Noto Sans KR', sans-serif";
        ctx.fillText(course.교과목명.slice(0, 12), bx + 8, by + 6, bw - 16);

        if (slot.room && bh >= 36) {
          ctx.fillStyle = "rgba(255,255,255,0.85)";
          ctx.font = "400 10px 'Noto Sans KR', sans-serif";
          ctx.fillText(slot.room, bx + 8, by + 23, bw - 16);
        }
      });
    });

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const dateStr = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;

    const link = document.createElement("a");
    link.download = `시간표_${dateStr}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,41,66,0.05),0_4px_12px_rgba(15,41,66,0.03)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-[16px] font-bold text-[#0B1C30]">주간 시간표</h3>
        <button
          type="button"
          onClick={handleDownloadImage}
          className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[#CBD5E1] bg-white px-3 text-[12px] font-medium text-[#0F2942] transition-colors hover:bg-[#F1F5F9]"
        >
          <Download className="h-3.5 w-3.5" />
          이미지 저장
        </button>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[820px]">
          <div className="grid grid-cols-[64px_repeat(6,minmax(0,1fr))] border-b border-[#E2E8F0] bg-[#F8FAFC]">
            <div className="py-2.5 text-center text-[12px] font-medium text-[#64748B]">
              시간
            </div>
            {DAYS.map((day) => (
              <div
                key={day}
                className="border-l border-[#E2E8F0] py-2.5 text-center text-[13px] font-bold text-[#0F2942]"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="relative grid grid-cols-[64px_repeat(6,minmax(0,1fr))]">
            <div className="relative">
              {Array.from({ length: TOTAL_SLOTS }, (_, idx) => {
                const isHour = idx % 2 === 0;
                const hour = START_HOUR + Math.floor(idx / 2);
                return (
                  <div
                    key={idx}
                    style={{ height: `${SLOT_HEIGHT}px` }}
                    className={`border-b pr-2 text-right text-[11px] tabular-nums ${
                      isHour
                        ? "border-[#E2E8F0] font-medium text-[#475569]"
                        : "border-[#F1F5F9] text-transparent"
                    }`}
                  >
                    {isHour ? `${String(hour).padStart(2, "0")}:00` : ""}
                  </div>
                );
              })}
            </div>

            {DAYS.map((day) => (
              <div
                key={day}
                className="relative border-l border-[#E2E8F0]"
                style={{ height: `${TOTAL_SLOTS * SLOT_HEIGHT}px` }}
              >
                {Array.from({ length: TOTAL_SLOTS }, (_, idx) => (
                  <div
                    key={idx}
                    style={{ height: `${SLOT_HEIGHT}px` }}
                    className={`border-b ${
                      idx % 2 === 0 ? "border-[#E2E8F0]" : "border-[#F1F5F9]"
                    }`}
                  />
                ))}

                {courses.map((course, courseIdx) => {
                  const color = BLOCK_COLORS[courseIdx % BLOCK_COLORS.length];
                  return course.slots
                    .filter((s) => s.day === day)
                    .map((slot, slotIdx) => {
                      const startIdx = Math.max(0, timeToSlotIndex(slot.start));
                      const endIdx = Math.min(
                        TOTAL_SLOTS,
                        timeToSlotIndex(slot.end)
                      );
                      const span = Math.max(1, endIdx - startIdx);

                      return (
                        <div
                          key={`${course.id}-${slotIdx}`}
                          style={{
                            top: `${startIdx * SLOT_HEIGHT + 2}px`,
                            height: `${span * SLOT_HEIGHT - 4}px`,
                            backgroundColor: color,
                          }}
                          className="group absolute inset-x-1 z-10 cursor-pointer rounded-md p-1.5 text-white shadow-xs transition-transform hover:z-30 hover:scale-[1.01]"
                        >
                          <p className="truncate text-[12px] font-bold leading-tight">
                            {course.교과목명}
                          </p>
                          {slot.room && (
                            <p className="mt-0.5 truncate text-[10px] text-white/85">
                              {slot.room}
                            </p>
                          )}

                                    {/* 호버 툴팁 (상단 행은 아래로, 나머지는 위로 표시해 잘림 방지) */}
                                    <div
                                      className={`pointer-events-none invisible absolute left-1/2 z-40 w-60 -translate-x-1/2 rounded-lg bg-[#0F2942] p-3 text-[12px] text-white opacity-0 shadow-xl transition-opacity group-hover:visible group-hover:opacity-100 ${
                                        startIdx < 4
                                          ? "top-full mt-2"
                                          : "bottom-full mb-2"
                                      }`}
                                    >
                                      <p className="font-bold">{course.교과목명}</p>
                                      <p className="mt-1 text-white/80">
                                        교수: {course.담당교수} · {slot.day} {slot.start}~
                                        {slot.end}
                                      </p>
                                      <p className="text-white/80 tabular-nums">
                                        수강/정원: {course.수강인원} / {course.정원}
                                      </p>
                                    </div>
                        </div>
                      );
                    });
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {unscheduledCourses.length > 0 && (
        <div className="mt-5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <p className="text-[13px] font-bold text-[#0F2942]">
            시간 미정 강좌 (e-Learning / K-MOOC 등)
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {unscheduledCourses.map((c) => (
              <span
                key={c.id}
                className="rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-[12px] font-medium text-[#334155]"
              >
                {c.교과목명} ({c.담당교수} · {c.학점}학점)
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function TimetableCourseTable({
  courses,
  showReason = true,
}: {
  courses: TimetableCourseItem[];
  showReason?: boolean;
}) {
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const [selectedAlt, setSelectedAlt] = useState<AlternativeCourseItem | null>(
    null
  );

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,41,66,0.05),0_4px_12px_rgba(15,41,66,0.03)]">
      <h3 className="mb-4 text-[16px] font-bold text-[#0B1C30]">
        선택된 강좌 목록
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[12px] font-medium text-[#475569]">
              <th className="px-3 py-3 font-medium">교과목명</th>
              <th className="px-3 py-3 font-medium">이수구분</th>
              <th className="px-3 py-3 text-center font-medium">학점</th>
              <th className="px-3 py-3 font-medium">담당교수</th>
              <th className="px-3 py-3 text-right font-medium">
                수강인원/정원
              </th>
              {showReason && <th className="px-3 py-3 font-medium">고른 이유</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {courses.map((course) => {
              const isCompetitive =
                course.정원 > 0 && course.수강인원 >= course.정원;
              return (
                <tr
                  key={course.id}
                  className="transition-colors hover:bg-[#F1F5F9]"
                >
                  <td className="px-3 py-3 font-medium text-[#0B1C30]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{course.교과목명}</span>
                      {course.alternatives && course.alternatives.length > 0 && (
                        <button
                          type="button"
                          onClick={() => toggleExpand(course.id)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#0D9488]/30 bg-[#E6F4F1] px-2.5 py-0.5 text-[11px] font-medium text-[#006A61] transition-colors hover:bg-[#0D9488] hover:text-white"
                        >
                          같은 시간대 추천 ({course.alternatives.length})
                          {expandedIds[course.id] ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          )}
                        </button>
                      )}
                    </div>
                    {expandedIds[course.id] &&
                      course.alternatives &&
                      course.alternatives.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {course.alternatives.map((alt) => (
                            <button
                              key={alt.id}
                              type="button"
                              onClick={() => setSelectedAlt(alt)}
                              className="inline-flex cursor-pointer rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[11px] font-normal text-[#334155] transition-colors hover:border-[#0D9488] hover:bg-[#E6F4F1] hover:text-[#0F2942]"
                            >
                              {alt.교과목명} ({alt.이수구분} · {alt.담당교수} ·{" "}
                              {alt.수강인원}/{alt.정원})
                            </button>
                          ))}
                        </div>
                      )}
                  </td>
                  <td className="px-3 py-3 text-[#334155]">
                    {course.이수구분}
                  </td>
                  <td className="px-3 py-3 text-center text-[#334155] tabular-nums">
                    {course.학점}
                  </td>
                  <td className="px-3 py-3 text-[#334155]">
                    {course.담당교수}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    <span className="font-medium text-[#0B1C30]">
                      {course.수강인원} / {course.정원}
                    </span>
                    {isCompetitive && (
                      <span className="ml-2 inline-flex rounded-full bg-[#FEE2E2] px-2 py-0.5 text-[11px] font-medium text-[#BA1A1A]">
                        경쟁 치열
                      </span>
                    )}
                  </td>
                  {showReason && (
                    <td className="px-3 py-3 text-[#475569]">
                      {course.reason ?? "-"}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {selectedAlt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedAlt(null)}
        >
          <div
            className="w-full max-w-sm rounded-[12px] border border-[#E2E8F0] bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex rounded bg-[#E8EFF7] px-2 py-0.5 text-[11px] font-medium text-[#0F2942]">
                  {selectedAlt.이수구분}
                </span>
                <h4 className="mt-1.5 text-[16px] font-bold text-[#0F2942]">
                  {selectedAlt.교과목명}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAlt(null)}
                aria-label="닫기"
                className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F2942]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-4 space-y-2 border-t border-[#E2E8F0] pt-3 text-[13px]">
              <div className="flex justify-between">
                <dt className="text-[#64748B]">담당교수</dt>
                <dd className="font-medium text-[#0B1C30]">
                  {selectedAlt.담당교수}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#64748B]">학점</dt>
                <dd className="font-medium text-[#0B1C30] tabular-nums">
                  {selectedAlt.학점}학점
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#64748B]">수강인원 / 정원</dt>
                <dd className="font-medium text-[#0B1C30] tabular-nums">
                  {selectedAlt.수강인원} / {selectedAlt.정원}
                  {selectedAlt.정원 > 0 &&
                    selectedAlt.수강인원 >= selectedAlt.정원 && (
                      <span className="ml-2 inline-flex rounded-full bg-[#FEE2E2] px-2 py-0.5 text-[11px] font-medium text-[#BA1A1A]">
                        경쟁 치열
                      </span>
                    )}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </section>
  );
}
