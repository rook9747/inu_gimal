import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export interface Course {
  id: number;
  semester: string;
  college: string;
  department: string;
  grade: string;
  category: string;
  area: string;
  code: string;
  name: string;
  nameEn: string;
  professor: string;
  affiliation: string;
  classroom: string;
  schedulePeriods: string;
  scheduleTimes: string;
  periodType: string;
  credits: number;
  hours: number;
  theoryHours: number;
  practiceHours: number;
  capacity: number;
  enrolled: number;
  enrolledMale: number;
  enrolledFemale: number;
  retakeCount: number;
  courseType: string;
  deliveryMethod: string;
  intensiveType: string;
  gradingType: string;
  isForeignLanguage: boolean;
}

interface RawTimeRow {
  순번: number;
  학기: string | null;
  "대학(원)": string | null;
  "학과(부)": string | null;
  학년: string | null;
  이수구분: string | null;
  이수영역: string | null;
  학수번호: string | null;
  교과목명: string | null;
  "교과목명(영문)": string | null;
  담당교수: string | null;
  소속: string | null;
  강의실: string | null;
  "시간표(교시)": string | null;
  "시간표(시간)": string | null;
  교시유형: string | null;
  학점: number | null;
  시수: number | null;
  이론: number | null;
  실습: number | null;
  정원: number | null;
  수강: number | null;
  "수강(남)": number | null;
  "수강(여)": number | null;
  재수강: number | null;
  수업구분: string | null;
  수업유형: string | null;
  집중이수제: string | null;
  성적평가: string | null;
  원어강의: string | null;
}

function normalizeSemester(raw: string | null): string {
  if (!raw) return "";
  return raw.includes("\uFFFD") ? "2026년 2학기" : raw;
}

function mapRawRowToCourse(row: RawTimeRow): Course {
  return {
    id: row.순번,
    semester: normalizeSemester(row.학기),
    college: row["대학(원)"] ?? "",
    department: row["학과(부)"] ?? "",
    grade: row.학년 ?? "",
    category: row.이수구분 ?? "",
    area: row.이수영역 ?? "",
    code: row.학수번호 ?? "",
    name: row.교과목명 ?? "",
    nameEn: row["교과목명(영문)"] ?? "",
    professor: row.담당교수 ?? "",
    affiliation: row.소속 ?? "",
    classroom: row.강의실 ?? "",
    schedulePeriods: row["시간표(교시)"] ?? "",
    scheduleTimes: row["시간표(시간)"] ?? "",
    periodType: row.교시유형 ?? "",
    credits: row.학점 ?? 0,
    hours: row.시수 ?? 0,
    theoryHours: row.이론 ?? 0,
    practiceHours: row.실습 ?? 0,
    capacity: row.정원 ?? 0,
    enrolled: row.수강 ?? 0,
    enrolledMale: row["수강(남)"] ?? 0,
    enrolledFemale: row["수강(여)"] ?? 0,
    retakeCount: row.재수강 ?? 0,
    courseType: row.수업구분 ?? "",
    deliveryMethod: row.수업유형 ?? "",
    intensiveType: row.집중이수제 ?? "",
    gradingType: row.성적평가 ?? "",
    isForeignLanguage: row.원어강의 === "Y",
  };
}

const PAGE_SIZE = 1000;

export async function getAllCourses(): Promise<Course[]> {
  const supabase = createAdminClient();
  const allRows: RawTimeRow[] = [];
  let from = 0;

  while (true) {
    const to = from + PAGE_SIZE - 1;
    const { data, error } = await supabase
      .from("time")
      .select("*")
      .order("순번", { ascending: true })
      .range(from, to);

    if (error) {
      throw new Error(`Failed to fetch courses: ${error.message}`);
    }

    if (!data || data.length === 0) {
      break;
    }

    allRows.push(...(data as RawTimeRow[]));

    if (data.length < PAGE_SIZE) {
      break;
    }

    from += PAGE_SIZE;
  }

  return allRows.map(mapRawRowToCourse);
}
