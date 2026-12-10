"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Course } from "@/lib/courses";
import type { CollegeSummaryItem } from "@/lib/dashboard";

const CARD_CLASS =
  "rounded-[12px] border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,41,66,0.05),0_4px_12px_rgba(15,41,66,0.03)]";

export function CollegeSummaryTable({
  rows,
}: {
  rows: CollegeSummaryItem[];
}) {
  return (
    <section className={CARD_CLASS}>
      <h3 className="mb-4 text-[16px] font-bold tracking-tight text-[#0B1C30]">
        대학별 강좌 분석 요약
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[12px] font-medium text-[#475569]">
              <th className="px-4 py-3 font-medium">대학명</th>
              <th className="px-4 py-3 text-right font-medium">학과 수</th>
              <th className="px-4 py-3 text-right font-medium">강좌수</th>
              <th className="px-4 py-3 text-right font-medium">총 수강인원</th>
              <th className="px-4 py-3 font-medium">평균 수강율</th>
              <th className="px-4 py-3 font-medium">원어강의 비율</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {rows.map((row) => (
              <tr
                key={row.college}
                className="transition-colors hover:bg-[#F1F5F9]"
              >
                <td className="px-4 py-3 font-medium text-[#0B1C30]">
                  {row.college}
                </td>
                <td className="px-4 py-3 text-right text-[#334155] tabular-nums">
                  {row.departmentCount}
                </td>
                <td className="px-4 py-3 text-right text-[#334155] tabular-nums">
                  {row.courseCount.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-right text-[#334155] tabular-nums">
                  {row.totalStudents.toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className="h-full rounded-full bg-[#0F2942]"
                        style={{
                          width: `${Math.min(row.avgEnrollmentRate, 100)}%`,
                        }}
                      />
                    </div>
                    <span className="text-[12px] font-medium text-[#0B1C30] tabular-nums">
                      {row.avgEnrollmentRate.toFixed(1)}%
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className="h-full rounded-full bg-[#0D9488]"
                        style={{
                          width: `${Math.min(row.foreignLanguageRate, 100)}%`,
                        }}
                      />
                    </div>
                    <span className="text-[12px] font-medium text-[#0B1C30] tabular-nums">
                      {row.foreignLanguageRate.toFixed(1)}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const PAGE_SIZE = 20;

export function CourseDetailTable({ courses }: { courses: Course[] }) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("전체");
  const [methodFilter, setMethodFilter] = useState("전체");
  const [dayFilter, setDayFilter] = useState("전체");
  const [page, setPage] = useState(1);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(courses.map((c) => c.category.trim()).filter(Boolean))
      ).sort(),
    [courses]
  );

  const methods = useMemo(
    () =>
      Array.from(
        new Set(courses.map((c) => c.deliveryMethod.trim()).filter(Boolean))
      ).sort(),
    [courses]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      if (categoryFilter !== "전체" && c.category !== categoryFilter) return false;
      if (methodFilter !== "전체" && c.deliveryMethod !== methodFilter)
        return false;
      if (dayFilter !== "전체" && !c.scheduleTimes.includes(`${dayFilter}(`))
        return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.professor.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [courses, search, categoryFilter, methodFilter, dayFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const visiblePages = useMemo(() => {
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, start + 4);
    const adjustedStart = Math.max(1, end - 4);
    const pages: number[] = [];
    for (let i = adjustedStart; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }, [currentPage, totalPages]);

  return (
    <section className={CARD_CLASS}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-[16px] font-bold tracking-tight text-[#0B1C30]">
          상세 강좌 정보
        </h3>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="교과목명, 담당교수 검색"
              className="h-9 w-60 rounded-[8px] border border-[#CBD5E1] bg-white pl-9 pr-3 text-[13px] text-[#0B1C30] placeholder:text-[#64748B] focus:border-[#0F2942] focus:outline-none"
            />
          </div>

          <select
            aria-label="이수구분 필터"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-[8px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-medium text-[#334155] focus:border-[#0F2942] focus:outline-none"
          >
            <option value="전체">이수구분: 전체</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="수업방법 필터"
            value={methodFilter}
            onChange={(e) => {
              setMethodFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-[8px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-medium text-[#334155] focus:border-[#0F2942] focus:outline-none"
          >
            <option value="전체">수업방법: 전체</option>
            {methods.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="요일 필터"
            value={dayFilter}
            onChange={(e) => {
              setDayFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-[8px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-medium text-[#334155] focus:border-[#0F2942] focus:outline-none"
          >
            <option value="전체">요일: 전체</option>
            <option value="월">월요일</option>
            <option value="화">화요일</option>
            <option value="수">수요일</option>
            <option value="목">목요일</option>
            <option value="금">금요일</option>
            <option value="토">토요일</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[12px] font-medium text-[#475569]">
              <th className="px-3 py-3 font-medium">학수번호</th>
              <th className="px-3 py-3 font-medium">교과목명</th>
              <th className="px-3 py-3 font-medium">이수구분</th>
              <th className="px-3 py-3 text-center font-medium">학점</th>
              <th className="px-3 py-3 font-medium">담당교수</th>
              <th className="px-3 py-3 font-medium">요일/시간</th>
              <th className="px-3 py-3 font-medium">수업방법</th>
              <th className="px-3 py-3 text-right font-medium">수강인원/정원</th>
              <th className="px-3 py-3 text-center font-medium">원어여부</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {pageItems.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-8 text-center text-[13px] text-[#64748B]"
                >
                  검색 결과가 없습니다
                </td>
              </tr>
            ) : (
              pageItems.map((course) => (
                <tr
                  key={course.id}
                  className="transition-colors hover:bg-[#F1F5F9]"
                >
                  <td className="px-3 py-3 font-medium text-[#0F2942] tabular-nums">
                    {course.code}
                  </td>
                  <td className="px-3 py-3 font-medium text-[#0B1C30]">
                    {course.name}
                  </td>
                  <td className="px-3 py-3 text-[#334155]">{course.category}</td>
                  <td className="px-3 py-3 text-center text-[#334155] tabular-nums">
                    {course.credits}
                  </td>
                  <td className="px-3 py-3 text-[#334155]">
                    {course.professor || "-"}
                  </td>
                  <td className="px-3 py-3 text-[#475569] tabular-nums">
                    {course.scheduleTimes || "-"}
                  </td>
                  <td className="px-3 py-3">
                    <span className="inline-flex rounded bg-[#E8EFF7] px-2 py-0.5 text-[12px] font-medium text-[#0F2942]">
                      {course.deliveryMethod || "-"}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right font-medium text-[#0B1C30] tabular-nums">
                    {course.enrolled} / {course.capacity}
                  </td>
                  <td className="px-3 py-3 text-center">
                    {course.isForeignLanguage ? (
                      <span className="inline-flex rounded-full bg-[#E6F4F1] px-2.5 py-0.5 text-[11px] font-medium text-[#006A61]">
                        원어
                      </span>
                    ) : (
                      <span className="text-[12px] text-[#64748B]">-</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 페이지네이션 */}
      <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-[12px] text-[#475569]">
        <span className="tabular-nums">
          총 {filtered.length.toLocaleString()}개 강좌 중{" "}
          {filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}–
          {Math.min(currentPage * PAGE_SIZE, filtered.length)} 표시
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-[8px] border border-[#CBD5E1] px-3 py-1.5 font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:opacity-40"
          >
            이전
          </button>
          {visiblePages.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              className={`h-8 w-8 rounded-[8px] font-medium tabular-nums transition-colors ${
                p === currentPage
                  ? "bg-[#0F2942] text-white"
                  : "border border-[#CBD5E1] text-[#334155] hover:bg-[#F1F5F9]"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-[8px] border border-[#CBD5E1] px-3 py-1.5 font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:opacity-40"
          >
            다음
          </button>
        </div>
      </div>
    </section>
  );
}
