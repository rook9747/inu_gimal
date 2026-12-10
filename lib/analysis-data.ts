import "server-only";
import { getAllCourses, type Course } from "@/lib/courses";
import { computeDashboardData } from "@/lib/dashboard";

export interface CourseEnrollmentHighlight {
  name: string;
  category: string;
  professor: string;
  scheduleTimes: string;
  enrolled: number;
  capacity: number;
  enrollmentRate: number;
}

export interface DepartmentSummaryItem {
  department: string;
  courseCount: number;
  totalStudents: number;
  avgEnrollmentRate: number;
  foreignLanguageRate: number;
}

export interface AnalysisSummaryPayload {
  scopeName: string;
  semester: string;
  kpis: {
    totalCourses: number;
    totalStudents: number;
    avgEnrollmentRate: number;
    foreignLanguageRate: number;
  };
  coursesByCategory: { label: string; value: number }[];
  avgEnrollmentByCategory: { label: string; value: number }[];
  deliveryMethods: { label: string; value: number }[];
  creditDistribution: { label: string; value: number }[];
  topProfessors: { name: string; count: number }[];
  coursesByDay: { day: string; count: number }[];
  coursesByTimeSlot: { slot: string; range: string; count: number }[];
  topEnrollmentCourses: CourseEnrollmentHighlight[];
  bottomEnrollmentCourses: CourseEnrollmentHighlight[];
  subSummary: unknown[];
}

function toHighlight(c: Course): CourseEnrollmentHighlight {
  const rate =
    c.capacity > 0 ? Math.round((c.enrolled / c.capacity) * 1000) / 10 : 0;
  return {
    name: c.name,
    category: c.category,
    professor: c.professor || "-",
    scheduleTimes: c.scheduleTimes || "-",
    enrolled: c.enrolled,
    capacity: c.capacity,
    enrollmentRate: rate,
  };
}

export async function buildAnalysisSummary(params: {
  college?: string | null;
  dept?: string | null;
  semester?: string | null;
}): Promise<AnalysisSummaryPayload> {
  const college = params.college?.trim() || null;
  const dept = params.dept?.trim() || null;

  const allCourses = await getAllCourses();
  const semester =
    params.semester?.trim() ||
    allCourses.find((c) => c.semester.trim())?.semester ||
    "2026년 2학기";

  const computed = computeDashboardData(allCourses, {
    college,
    department: dept,
    semester,
  });

  const scopedCourses = allCourses.filter((c) => {
    if (semester && c.semester !== semester) return false;
    if (college && c.college !== college) return false;
    if (dept && c.department !== dept) return false;
    return true;
  });

  const validCapacityCourses = scopedCourses
    .filter((c) => c.capacity > 0)
    .sort((a, b) => b.enrolled / b.capacity - a.enrolled / a.capacity);

  const topEnrollmentCourses = validCapacityCourses.slice(0, 5).map(toHighlight);
  const bottomEnrollmentCourses = validCapacityCourses
    .slice(-5)
    .reverse()
    .map(toHighlight);

  let subSummary: unknown[] = [];
  if (!college && !dept) {
    subSummary = computed.collegeSummary;
  } else if (college && !dept) {
    const deptMap = new Map<string, Course[]>();
    for (const c of scopedCourses) {
      const d = c.department.trim() || "기타";
      const list = deptMap.get(d) ?? [];
      list.push(c);
      deptMap.set(d, list);
    }
    subSummary = Array.from(deptMap.entries())
      .map(([department, list]): DepartmentSummaryItem => {
        const valid = list.filter((c) => c.capacity > 0);
        const avgRate =
          valid.length > 0
            ? Math.round(
                (valid.reduce(
                  (s, c) => s + Math.min(c.enrolled / c.capacity, 1) * 100,
                  0
                ) /
                  valid.length) *
                  10
              ) / 10
            : 0;
        const foreignRate =
          list.length > 0
            ? Math.round(
                (list.filter((c) => c.isForeignLanguage).length / list.length) *
                  1000
              ) / 10
            : 0;
        return {
          department,
          courseCount: list.length,
          totalStudents: list.reduce((s, c) => s + c.enrolled, 0),
          avgEnrollmentRate: avgRate,
          foreignLanguageRate: foreignRate,
        };
      })
      .sort((a, b) => b.courseCount - a.courseCount);
  }

  const scopeName =
    college && dept ? `${college} > ${dept}` : college ? college : "전체";

  return {
    scopeName,
    semester,
    kpis: computed.kpis,
    coursesByCategory: computed.coursesByCategory,
    avgEnrollmentByCategory: computed.avgEnrollmentByCategory,
    deliveryMethods: computed.deliveryMethods,
    creditDistribution: computed.creditDistribution,
    topProfessors: computed.topProfessors,
    coursesByDay: computed.coursesByDay,
    coursesByTimeSlot: computed.coursesByTimeSlot,
    topEnrollmentCourses,
    bottomEnrollmentCourses,
    subSummary,
  };
}
