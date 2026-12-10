import type { Course } from "@/lib/courses";
import { parseScheduleTimes } from "@/lib/schedule";

export interface DashboardFilter {
  college?: string | null;
  department?: string | null;
  semester?: string | null;
}

export interface DashboardKpis {
  totalCourses: number;
  totalStudents: number;
  avgEnrollmentRate: number;
  foreignLanguageRate: number;
}

export interface LabelValueItem {
  label: string;
  value: number;
}

export interface TimeSlotItem {
  slot: "오전" | "낮" | "오후" | "야간";
  range: string;
  count: number;
}

export interface CollegeSummaryItem {
  college: string;
  departmentCount: number;
  courseCount: number;
  totalStudents: number;
  avgEnrollmentRate: number;
  foreignLanguageRate: number;
}

export interface ComputedDashboardData {
  kpis: DashboardKpis;
  coursesByCategory: LabelValueItem[];
  avgEnrollmentByCategory: LabelValueItem[];
  deliveryMethods: LabelValueItem[];
  creditDistribution: LabelValueItem[];
  topProfessors: { name: string; count: number }[];
  coursesByDay: { day: string; count: number }[];
  coursesByTimeSlot: TimeSlotItem[];
  collegeSummary: CollegeSummaryItem[];
}

const DAYS = ["월", "화", "수", "목", "금", "토"] as const;

function extractScheduleDaysAndHours(scheduleTimes: string): {
  days: Set<string>;
  hours: number[];
} {
  const slots = parseScheduleTimes(scheduleTimes);
  const days = new Set<string>();
  const hours: number[] = [];

  for (const s of slots) {
    days.add(s.day);
    const hour = Number.parseInt(s.start.split(":")[0], 10);
    if (!Number.isNaN(hour)) {
      hours.push(hour);
    }
  }

  return { days, hours };
}

function calcAvgEnrollmentRate(courses: Course[]): number {
  const valid = courses.filter((c) => c.capacity > 0);
  if (valid.length === 0) return 0;

  const sumRate = valid.reduce(
    (acc, c) => acc + Math.min(c.enrolled / c.capacity, 1) * 100,
    0
  );
  return Math.round((sumRate / valid.length) * 10) / 10;
}

function calcForeignRate(courses: Course[]): number {
  if (courses.length === 0) return 0;
  const foreignCount = courses.filter((c) => c.isForeignLanguage).length;
  return Math.round((foreignCount / courses.length) * 1000) / 10;
}

export function computeDashboardData(
  allCourses: Course[],
  filter: DashboardFilter = {}
): ComputedDashboardData {
  const filtered = allCourses.filter((c) => {
    if (filter.semester && c.semester !== filter.semester) return false;
    if (filter.college && c.college !== filter.college) return false;
    if (filter.department && c.department !== filter.department) return false;
    return true;
  });

  // 1. KPI
  const totalCourses = filtered.length;
  const totalStudents = filtered.reduce((sum, c) => sum + c.enrolled, 0);
  const avgEnrollmentRate = calcAvgEnrollmentRate(filtered);
  const foreignLanguageRate = calcForeignRate(filtered);

  // 2. 이수구분별 강좌수 & 평균 수강인원
  const categoryMap = new Map<string, { count: number; enrolledSum: number }>();
  for (const c of filtered) {
    const key = c.category.trim() || "기타";
    const prev = categoryMap.get(key) ?? { count: 0, enrolledSum: 0 };
    categoryMap.set(key, {
      count: prev.count + 1,
      enrolledSum: prev.enrolledSum + c.enrolled,
    });
  }

  const coursesByCategory: LabelValueItem[] = Array.from(categoryMap.entries())
    .map(([label, stat]) => ({ label, value: stat.count }))
    .sort((a, b) => b.value - a.value);

  const avgEnrollmentByCategory: LabelValueItem[] = Array.from(categoryMap.entries())
    .map(([label, stat]) => ({
      label,
      value: stat.count > 0 ? Math.round(stat.enrolledSum / stat.count) : 0,
    }))
    .sort((a, b) => b.value - a.value);

  // 3. 수업방법 유형 분포
  const deliveryMap = new Map<string, number>();
  for (const c of filtered) {
    const key = c.deliveryMethod.trim() || "기타";
    deliveryMap.set(key, (deliveryMap.get(key) ?? 0) + 1);
  }
  const sortedDelivery = Array.from(deliveryMap.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);

  const deliveryMethods: LabelValueItem[] =
    sortedDelivery.length > 9
      ? [
          ...sortedDelivery.slice(0, 9),
          {
            label: "기타",
            value: sortedDelivery
              .slice(9)
              .reduce((sum, item) => sum + item.value, 0),
          },
        ]
      : sortedDelivery;

  // 4. 학점 구성 비율 (1학점, 2학점, 3학점, 4학점 이상)
  const creditBuckets = {
    "1학점": 0,
    "2학점": 0,
    "3학점": 0,
    "4학점 이상": 0,
  };
  for (const c of filtered) {
    if (c.credits <= 1) creditBuckets["1학점"] += 1;
    else if (c.credits === 2) creditBuckets["2학점"] += 1;
    else if (c.credits === 3) creditBuckets["3학점"] += 1;
    else creditBuckets["4학점 이상"] += 1;
  }
  const creditDistribution: LabelValueItem[] = Object.entries(creditBuckets).map(
    ([label, value]) => ({ label, value })
  );

  // 5. 담당 교수별 강좌수 Top 8 (교수명이 비어 있는 강좌 제외)
  const profMap = new Map<string, number>();
  for (const c of filtered) {
    const prof = c.professor.trim();
    if (!prof) continue;
    profMap.set(prof, (profMap.get(prof) ?? 0) + 1);
  }
  const topProfessors = Array.from(profMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // 6. 요일별 수업 강좌 수 (월~토) & 수업 시간별 강좌 수
  const dayCounts = new Map<string, number>(DAYS.map((d) => [d, 0]));
  const slotCounts = {
    오전: 0,
    낮: 0,
    오후: 0,
    야간: 0,
  };

  for (const c of filtered) {
    const { days, hours } = extractScheduleDaysAndHours(c.scheduleTimes);
    for (const d of days) {
      dayCounts.set(d, (dayCounts.get(d) ?? 0) + 1);
    }

    const slotsForCourse = new Set<"오전" | "낮" | "오후" | "야간">();
    for (const h of hours) {
      if (h >= 9 && h < 12) slotsForCourse.add("오전");
      else if (h >= 12 && h < 15) slotsForCourse.add("낮");
      else if (h >= 15 && h < 18) slotsForCourse.add("오후");
      else if (h >= 18) slotsForCourse.add("야간");
    }
    for (const s of slotsForCourse) {
      slotCounts[s] += 1;
    }
  }

  const coursesByDay = DAYS.map((day) => ({
    day,
    count: dayCounts.get(day) ?? 0,
  }));

  const coursesByTimeSlot: TimeSlotItem[] = [
    { slot: "오전", range: "09~12시", count: slotCounts["오전"] },
    { slot: "낮", range: "12~15시", count: slotCounts["낮"] },
    { slot: "오후", range: "15~18시", count: slotCounts["오후"] },
    { slot: "야간", range: "18시~", count: slotCounts["야간"] },
  ];

  // 7. 대학별 강좌 분석 요약 (학기 필터만 적용한 전체 대학 기준)
  const semesterCourses = filter.semester
    ? allCourses.filter((c) => c.semester === filter.semester)
    : allCourses;

  const collegeMap = new Map<string, Course[]>();
  for (const c of semesterCourses) {
    const col = c.college.trim() || "기타";
    const list = collegeMap.get(col) ?? [];
    list.push(c);
    collegeMap.set(col, list);
  }

  const collegeSummary: CollegeSummaryItem[] = Array.from(collegeMap.entries())
    .map(([college, list]) => {
      const depts = new Set(
        list.map((c) => c.department.trim()).filter((d) => d.length > 0)
      );
      return {
        college,
        departmentCount: depts.size,
        courseCount: list.length,
        totalStudents: list.reduce((sum, c) => sum + c.enrolled, 0),
        avgEnrollmentRate: calcAvgEnrollmentRate(list),
        foreignLanguageRate: calcForeignRate(list),
      };
    })
    .sort((a, b) => b.courseCount - a.courseCount);

  return {
    kpis: {
      totalCourses,
      totalStudents,
      avgEnrollmentRate,
      foreignLanguageRate,
    },
    coursesByCategory,
    avgEnrollmentByCategory,
    deliveryMethods,
    creditDistribution,
    topProfessors,
    coursesByDay,
    coursesByTimeSlot,
    collegeSummary,
  };
}
