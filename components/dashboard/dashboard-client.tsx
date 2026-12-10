"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import type { Course } from "@/lib/courses";
import { computeDashboardData } from "@/lib/dashboard";
import { Sidebar, type SidebarCollegeNode } from "@/components/dashboard/sidebar";
import {
  DayDistributionChart,
  DonutChart,
  TimeSlotChart,
  TopProfessorsChart,
  VerticalBarChart,
} from "@/components/dashboard/charts";
import {
  CollegeSummaryTable,
  CourseDetailTable,
} from "@/components/dashboard/tables";
import { AnalysisSheet } from "@/components/dashboard/analysis-sheet";
import { Footer } from "@/components/Footer";

const CHART_COLORS = [
  "#0F2942",
  "#0D9488",
  "#3B82A6",
  "#5B6ABF",
  "#D9822B",
  "#64748B",
] as const;

function attachColors(items: { label: string; value: number }[]) {
  return items.map((item, idx) => ({
    ...item,
    color: CHART_COLORS[idx % CHART_COLORS.length],
  }));
}

export function DashboardClient({ allCourses }: { allCourses: Course[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const semesters = useMemo(() => {
    const list = Array.from(
      new Set(allCourses.map((c) => c.semester.trim()).filter(Boolean))
    );
    return list.length > 0 ? list : ["2026-2학기"];
  }, [allCourses]);

  const [semester, setSemester] = useState<string>(semesters[0]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const colleges: SidebarCollegeNode[] = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const c of allCourses) {
      if (semester && c.semester !== semester) continue;
      const col = c.college.trim();
      const dept = c.department.trim();
      if (!col) continue;
      if (!map.has(col)) map.set(col, new Set());
      if (dept) map.get(col)!.add(dept);
    }
    return Array.from(map.entries()).map(([name, depts]) => ({
      name,
      departments: Array.from(depts),
    }));
  }, [allCourses, semester]);

  const hasDefaultTrade = useMemo(
    () =>
      colleges.some(
        (c) => c.name === "글로벌정경대학" && c.departments.includes("무역학부")
      ),
    [colleges]
  );

  const collegeParam = searchParams.get("college");
  const deptParam = searchParams.get("dept");
  const hasQuerySelection = searchParams.has("college") || searchParams.has("dept");

  const selectedCollege = hasQuerySelection
    ? collegeParam
    : hasDefaultTrade
    ? "글로벌정경대학"
    : null;
  const selectedDepartment = hasQuerySelection
    ? deptParam
    : hasDefaultTrade
    ? "무역학부"
    : null;

  const handleSelectScope = (college: string | null, dept: string | null) => {
    const params = new URLSearchParams();
    if (college) params.set("college", college);
    if (dept) params.set("dept", dept);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const dataset = useMemo(
    () =>
      computeDashboardData(allCourses, {
        college: selectedCollege,
        department: selectedDepartment,
        semester,
      }),
    [allCourses, selectedCollege, selectedDepartment, semester]
  );

  const filteredCourses = useMemo(
    () =>
      allCourses.filter((c) => {
        if (semester && c.semester !== semester) return false;
        if (selectedCollege && c.college !== selectedCollege) return false;
        if (selectedDepartment && c.department !== selectedDepartment)
          return false;
        return true;
      }),
    [allCourses, semester, selectedCollege, selectedDepartment]
  );

  const pageTitle = selectedDepartment
    ? `${selectedDepartment} 교과목 현황`
    : selectedCollege
    ? `${selectedCollege} 교과목 현황`
    : "인천대학교 전체 교과목 현황";

  const selectedCollegeDeptCount = useMemo(
    () =>
      colleges.find((c) => c.name === selectedCollege)?.departments.length ?? 0,
    [colleges, selectedCollege]
  );

  const pageSubtitle = selectedDepartment
    ? `${selectedCollege} · ${semester} · 개설 강좌 ${dataset.kpis.totalCourses.toLocaleString()}개`
    : selectedCollege
    ? `학과 ${selectedCollegeDeptCount}개 · ${semester} · 개설 강좌 ${dataset.kpis.totalCourses.toLocaleString()}개`
    : `인천대학교 전체 · ${semester} · 개설 강좌 ${dataset.kpis.totalCourses.toLocaleString()}개`;

  const coursesByCategoryColored = useMemo(
    () => attachColors(dataset.coursesByCategory),
    [dataset.coursesByCategory]
  );
  const avgEnrollmentColored = useMemo(
    () => attachColors(dataset.avgEnrollmentByCategory),
    [dataset.avgEnrollmentByCategory]
  );
  const deliveryMethodsColored = useMemo(
    () => attachColors(dataset.deliveryMethods),
    [dataset.deliveryMethods]
  );
  const CREDIT_COLORS = ["#0F2942", "#0D9488", "#D9822B", "#6366F1"] as const;
  const creditDistributionColored = useMemo(
    () =>
      dataset.creditDistribution.map((item, idx) => ({
        ...item,
        color: CREDIT_COLORS[idx % CREDIT_COLORS.length],
      })),
    [dataset.creditDistribution]
  );

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#0B1C30]">
      <Sidebar
        colleges={colleges}
        selectedCollege={selectedCollege}
        selectedDepartment={selectedDepartment}
        onSelect={handleSelectScope}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
      />

      <main
        className={`min-w-[1040px] p-6 transition-[margin] duration-300 ease-in-out ${
          isSidebarCollapsed ? "ml-0" : "ml-[280px]"
        }`}
      >
        <div className="mx-auto max-w-[1160px] space-y-6">
          {/* 0행: 브레드크럼 -> 실선 -> 제목 + (개설 학기 / AI 강의 분석) -> 실선 */}
          <header className="pt-1">
            <div className="border-b border-[#E2E8F0] pb-6">
              <nav
                aria-label="현재 위치"
                className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 py-1.5 text-[13px] text-[#64748B] shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => handleSelectScope(null, null)}
                  aria-label="전체 대시보드로 이동"
                  className="flex items-center text-[#475569] transition-colors hover:text-[#0F2942]"
                >
                  <Home className="h-3.5 w-3.5" />
                </button>
                <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
                <button
                  type="button"
                  onClick={() => handleSelectScope(null, null)}
                  className={`transition-colors hover:text-[#0F2942] ${
                    !selectedCollege ? "font-bold text-[#0F2942]" : "font-medium"
                  }`}
                >
                  전체 대시보드
                </button>
                {selectedCollege && (
                  <>
                    <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
                    <button
                      type="button"
                      onClick={() => handleSelectScope(selectedCollege, null)}
                      className={`transition-colors hover:text-[#0F2942] ${
                        !selectedDepartment
                          ? "font-bold text-[#0F2942]"
                          : "font-medium"
                      }`}
                    >
                      {selectedCollege}
                    </button>
                  </>
                )}
                {selectedDepartment && (
                  <>
                    <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
                    <button
                      type="button"
                      onClick={() =>
                        handleSelectScope(selectedCollege, selectedDepartment)
                      }
                      className="font-bold text-[#0F2942]"
                    >
                      {selectedDepartment}
                    </button>
                  </>
                )}
              </nav>
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] py-6">
              <div>
                <div className="flex items-center gap-3">
                  <span className="h-7 w-1 shrink-0 rounded-full bg-[#0D9488]" />
                  <h1 className="text-[28px] font-bold tracking-tight text-[#0F2942]">
                    {pageTitle}
                  </h1>
                </div>
                <p className="mt-1.5 pl-4 text-[14px] text-[#64748B] tabular-nums">
                  {pageSubtitle}
                </p>
              </div>

              <div className="flex flex-col items-end gap-3">
                <div className="flex items-center gap-2.5">
                  <label
                    htmlFor="semester-select"
                    className="text-[13px] font-medium text-[#475569]"
                  >
                    개설 학기
                  </label>
                  <select
                    id="semester-select"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="h-9 w-[152px] rounded-[8px] border border-[#CBD5E1] bg-white px-3 text-[13px] font-medium text-[#0F2942] shadow-xs focus:border-[#0F2942] focus:outline-none"
                  >
                    {semesters.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <AnalysisSheet
                  selectedCollege={selectedCollege}
                  selectedDepartment={selectedDepartment}
                  semester={semester}
                  buttonClassName="w-[152px]"
                />
              </div>
            </div>
          </header>

          {/* 1행: KPI 카드 4개 */}
          <section aria-label="핵심 지표" className="grid grid-cols-4 gap-6">
            <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,41,66,0.05),0_4px_12px_rgba(15,41,66,0.03)]">
              <p className="text-[13px] font-medium text-[#64748B]">총 강좌수</p>
              <p className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-[#0F2942] tabular-nums">
                {dataset.kpis.totalCourses.toLocaleString()}
                <span className="ml-1 text-[15px] font-medium text-[#475569]">
                  개
                </span>
              </p>
            </div>

            <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,41,66,0.05),0_4px_12px_rgba(15,41,66,0.03)]">
              <p className="text-[13px] font-medium text-[#64748B]">
                총 수강인원
              </p>
              <p className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-[#0F2942] tabular-nums">
                {dataset.kpis.totalStudents.toLocaleString()}
                <span className="ml-1 text-[15px] font-medium text-[#475569]">
                  명
                </span>
              </p>
            </div>

            <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,41,66,0.05),0_4px_12px_rgba(15,41,66,0.03)]">
              <p className="text-[13px] font-medium text-[#64748B]">
                평균 수강율(%)
              </p>
              <p className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-[#0D9488] tabular-nums">
                {dataset.kpis.avgEnrollmentRate.toFixed(1)}
                <span className="ml-0.5 text-[16px] font-medium">%</span>
              </p>
            </div>

            <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,41,66,0.05),0_4px_12px_rgba(15,41,66,0.03)]">
              <p className="text-[13px] font-medium text-[#64748B]">
                원어강의 비율(%)
              </p>
              <p className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-[#0F2942] tabular-nums">
                {dataset.kpis.foreignLanguageRate.toFixed(1)}
                <span className="ml-0.5 text-[16px] font-medium">%</span>
              </p>
            </div>
          </section>

          {/* 2행: 이수구분별 강좌수 / 이수구분별 평균 수강인원 */}
          <section className="grid grid-cols-2 gap-6">
            <VerticalBarChart
              title="이수구분별 강좌수"
              subtitle="단위: 개"
              data={coursesByCategoryColored}
              unit="개 강좌"
            />
            <VerticalBarChart
              title="이수구분별 평균 수강인원"
              subtitle="단위: 명"
              data={avgEnrollmentColored}
              unit="명"
            />
          </section>

          {/* 3행: 수업방법 유형 분포 / 학점 구성 비율 */}
          <section className="grid grid-cols-2 gap-6">
            <DonutChart
              title="수업방법 유형 분포"
              centerLabel="전체 강좌"
              data={deliveryMethodsColored}
              unit="개"
            />
            <DonutChart
              title="학점 구성 비율"
              centerLabel="전체 강좌"
              data={creditDistributionColored}
              unit="개"
            />
          </section>

          {/* 4행: 담당 교수별 강좌수 Top 8 / 요일별 수업 강좌 수 / 수업 시간별 강좌 수 */}
          <section className="grid grid-cols-3 gap-6">
            <TopProfessorsChart data={dataset.topProfessors} />
            <DayDistributionChart data={dataset.coursesByDay} />
            <TimeSlotChart data={dataset.coursesByTimeSlot} />
          </section>

          {/* 5행: 대학별 강좌 분석 요약 */}
          <CollegeSummaryTable rows={dataset.collegeSummary} />

          {/* 6행: 상세 강좌 정보 */}
          <CourseDetailTable courses={filteredCourses} />

          {/* 푸터 */}
          <Footer />
        </div>
      </main>
    </div>
  );
}
