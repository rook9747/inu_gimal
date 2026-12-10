export interface CollegeNode {
  id: string;
  name: string;
  departments: { id: string; name: string }[];
}

export interface KpiMetrics {
  totalCourses: number;
  totalStudents: number;
  avgEnrollmentRate: number;
  foreignLanguageRate: number;
}

export interface CategoryDatum {
  label: string;
  value: number;
  color: string;
}

export interface CollegeSummaryRow {
  college: string;
  departmentCount: number;
  courseCount: number;
  totalStudents: number;
  avgEnrollmentRate: number;
  foreignLanguageRate: number;
}

export interface CourseRow {
  code: string;
  name: string;
  category: "전공필수" | "전공선택" | "교양필수" | "교양선택" | "일반선택" | "교직";
  credits: number;
  professor: string;
  schedule: string;
  day: "월" | "화" | "수" | "목" | "금" | "토";
  method: "대면" | "비대면" | "혼합" | "플립러닝";
  enrolled: number;
  capacity: number;
  isForeign: boolean;
}

export const SEMESTERS = ["2026-2학기", "2026-1학기", "2025-2학기"] as const;

export const COLLEGES: CollegeNode[] = [
  {
    id: "humanities",
    name: "인문대학",
    departments: [
      { id: "korean", name: "국어국문학과" },
      { id: "english", name: "영어영문학과" },
      { id: "german", name: "독어독문학과" },
      { id: "history", name: "사학과" },
      { id: "philosophy", name: "철학과" },
    ],
  },
  {
    id: "natural-sciences",
    name: "자연과학대학",
    departments: [
      { id: "math", name: "수학과" },
      { id: "physics", name: "물리학과" },
      { id: "chemistry", name: "화학과" },
      { id: "fashion", name: "패션산업학과" },
    ],
  },
  {
    id: "social-sciences",
    name: "사회과학대학",
    departments: [
      { id: "social-welfare", name: "사회복지학과" },
      { id: "media", name: "미디어커뮤니케이션학과" },
      { id: "library", name: "문헌정보학과" },
      { id: "psychology", name: "창의인재개발학과" },
    ],
  },
  {
    id: "global-politics-economics",
    name: "글로벌정경대학",
    departments: [
      { id: "public-admin", name: "행정학과" },
      { id: "political-science", name: "정치외교학과" },
      { id: "economics", name: "경제학과" },
      { id: "trade", name: "무역학부" },
      { id: "consumer", name: "소비자학과" },
    ],
  },
  {
    id: "engineering",
    name: "공과대학",
    departments: [
      { id: "mechanical", name: "기계공학과" },
      { id: "electrical", name: "전기공학과" },
      { id: "electronics", name: "전자공학과" },
      { id: "industrial", name: "산업경영공학과" },
      { id: "materials", name: "신소재공학과" },
    ],
  },
  {
    id: "it",
    name: "정보기술대학",
    departments: [
      { id: "computer", name: "컴퓨터공학부" },
      { id: "info-comm", name: "정보통신공학과" },
      { id: "embedded", name: "임베디드시스템공학과" },
    ],
  },
  {
    id: "business",
    name: "경영대학",
    departments: [
      { id: "business-admin", name: "경영학부" },
      { id: "tax-accounting", name: "세무회계학과" },
      { id: "data-science", name: "데이터과학과" },
    ],
  },
  {
    id: "arts-sports",
    name: "예술체육대학",
    departments: [
      { id: "fine-arts", name: "조형예술학부" },
      { id: "design", name: "디자인학부" },
      { id: "performing-arts", name: "공연예술학과" },
      { id: "sports", name: "체육학부" },
    ],
  },
  {
    id: "education",
    name: "사범대학",
    departments: [
      { id: "korean-edu", name: "국어교육과" },
      { id: "english-edu", name: "영어교육과" },
      { id: "math-edu", name: "수학교육과" },
      { id: "early-childhood", name: "유아교육과" },
    ],
  },
  {
    id: "urban-science",
    name: "도시과학대학",
    departments: [
      { id: "urban-admin", name: "도시행정학과" },
      { id: "civil-env", name: "건설환경공학부" },
      { id: "architecture", name: "도시건축학부" },
    ],
  },
  {
    id: "life-science",
    name: "생명과학기술대학",
    departments: [
      { id: "life-sci", name: "생명과학부" },
      { id: "bio-eng", name: "생명공학부" },
      { id: "nano-bio", name: "나노바이오전공" },
    ],
  },
  {
    id: "northeast-asia",
    name: "동북아국제통상물류학부",
    departments: [
      { id: "nea-trade", name: "동북아국제통상전공" },
      { id: "smart-logistics", name: "스마트물류공학전공" },
      { id: "ibe", name: "국제경영전공" },
    ],
  },
  {
    id: "law",
    name: "법학부",
    departments: [
      { id: "public-law", name: "공법전공" },
      { id: "private-law", name: "사법전공" },
      { id: "global-law", name: "글로벌법학전공" },
    ],
  },
];

export const CHART_COLORS = [
  "#0F2942", // 짙은 네이비
  "#0D9488", // 틸
  "#3B82A6", // 스틸 블루
  "#5B6ABF", // 인디고
  "#D9822B", // 앰버
  "#64748B", // 슬레이트
] as const;

export const COLLEGE_SUMMARY_ROWS: CollegeSummaryRow[] = [
  { college: "인문대학", departmentCount: 5, courseCount: 214, totalStudents: 6840, avgEnrollmentRate: 88.4, foreignLanguageRate: 14.5 },
  { college: "자연과학대학", departmentCount: 4, courseCount: 168, totalStudents: 5320, avgEnrollmentRate: 84.2, foreignLanguageRate: 11.9 },
  { college: "사회과학대학", departmentCount: 4, courseCount: 152, totalStudents: 5610, avgEnrollmentRate: 91.3, foreignLanguageRate: 13.2 },
  { college: "글로벌정경대학", departmentCount: 5, courseCount: 246, totalStudents: 9480, avgEnrollmentRate: 93.6, foreignLanguageRate: 28.5 },
  { college: "공과대학", departmentCount: 5, courseCount: 288, totalStudents: 10120, avgEnrollmentRate: 89.7, foreignLanguageRate: 16.3 },
  { college: "정보기술대학", departmentCount: 3, courseCount: 192, totalStudents: 7490, avgEnrollmentRate: 95.1, foreignLanguageRate: 22.4 },
  { college: "경영대학", departmentCount: 3, courseCount: 176, totalStudents: 7180, avgEnrollmentRate: 94.2, foreignLanguageRate: 26.7 },
  { college: "예술체육대학", departmentCount: 4, courseCount: 184, totalStudents: 4210, avgEnrollmentRate: 86.5, foreignLanguageRate: 6.5 },
  { college: "사범대학", departmentCount: 4, courseCount: 148, totalStudents: 4380, avgEnrollmentRate: 90.8, foreignLanguageRate: 15.5 },
  { college: "도시과학대학", departmentCount: 3, courseCount: 136, totalStudents: 4590, avgEnrollmentRate: 87.9, foreignLanguageRate: 10.3 },
  { college: "생명과학기술대학", departmentCount: 3, courseCount: 124, totalStudents: 4120, avgEnrollmentRate: 89.1, foreignLanguageRate: 18.5 },
  { college: "동북아국제통상물류학부", departmentCount: 3, courseCount: 94, totalStudents: 3290, avgEnrollmentRate: 92.4, foreignLanguageRate: 54.3 },
  { college: "법학부", departmentCount: 3, courseCount: 82, totalStudents: 2870, avgEnrollmentRate: 88.0, foreignLanguageRate: 9.8 },
];

export const SAMPLE_COURSES: CourseRow[] = [
  { code: "TRD2011", name: "국제무역론", category: "전공필수", credits: 3, professor: "김성호", schedule: "월 10:00~11:30 / 수 10:00~11:30", day: "월", method: "대면", enrolled: 58, capacity: 60, isForeign: false },
  { code: "TRD2042", name: "International Trade Practice", category: "전공필수", credits: 3, professor: "이정민", schedule: "화 13:00~14:30 / 목 13:00~14:30", day: "화", method: "대면", enrolled: 54, capacity: 55, isForeign: true },
  { code: "TRD3015", name: "글로벌공급망관리(SCM)", category: "전공선택", credits: 3, professor: "박지훈", schedule: "수 15:00~17:50", day: "수", method: "플립러닝", enrolled: 48, capacity: 50, isForeign: false },
  { code: "TRD3028", name: "무역결제와외환론", category: "전공선택", credits: 3, professor: "최유진", schedule: "목 10:30~12:00 / 화 10:30~12:00", day: "목", method: "대면", enrolled: 52, capacity: 55, isForeign: false },
  { code: "TRD3051", name: "Global Trade & WTO Law", category: "전공선택", credits: 3, professor: "James Park", schedule: "금 09:00~11:50", day: "금", method: "혼합", enrolled: 41, capacity: 45, isForeign: true },
  { code: "TRD4012", name: "해상보험과운송실무", category: "전공선택", credits: 3, professor: "정우성", schedule: "월 13:30~15:00 / 수 13:30~15:00", day: "월", method: "대면", enrolled: 46, capacity: 50, isForeign: false },
  { code: "TRD4033", name: "디지털무역과전자상거래", category: "전공선택", credits: 3, professor: "한지혜", schedule: "화 15:00~17:50", day: "화", method: "비대면", enrolled: 63, capacity: 65, isForeign: false },
  { code: "TRD1004", name: "무역학원론", category: "전공필수", credits: 3, professor: "김성호", schedule: "월 09:00~10:30 / 수 09:00~10:30", day: "월", method: "대면", enrolled: 68, capacity: 70, isForeign: false },
  { code: "GEN1021", name: "글로벌경제의이해", category: "교양필수", credits: 2, professor: "오현우", schedule: "목 14:00~15:50", day: "목", method: "비대면", enrolled: 85, capacity: 90, isForeign: false },
  { code: "GEN2045", name: "비즈니스영어프레젠테이션", category: "교양선택", credits: 2, professor: "Sarah Kim", schedule: "금 13:00~14:50", day: "금", method: "대면", enrolled: 32, capacity: 35, isForeign: true },
  { code: "TRD3091", name: "관세법및통관실무", category: "전공선택", credits: 3, professor: "강민수", schedule: "수 18:00~20:50", day: "수", method: "혼합", enrolled: 39, capacity: 45, isForeign: false },
  { code: "TRD4088", name: "무역데이터분석캡스톤", category: "전공선택", credits: 4, professor: "한지혜", schedule: "토 09:30~13:20", day: "토", method: "플립러닝", enrolled: 28, capacity: 30, isForeign: false },
  { code: "GEN3011", name: "현대사회와소비자법", category: "일반선택", credits: 2, professor: "윤서연", schedule: "화 18:00~19:50", day: "화", method: "비대면", enrolled: 55, capacity: 60, isForeign: false },
  { code: "EDU2014", name: "상업교과교재연구및지도법", category: "교직", credits: 3, professor: "송민재", schedule: "금 15:00~17:50", day: "금", method: "대면", enrolled: 18, capacity: 25, isForeign: false },
];

export interface DashboardDataset {
  kpis: KpiMetrics;
  coursesByCategory: CategoryDatum[];
  avgEnrollmentByCategory: CategoryDatum[];
  deliveryMethods: CategoryDatum[];
  creditDistribution: CategoryDatum[];
  topProfessors: { name: string; count: number }[];
  coursesByDay: { day: string; count: number }[];
  coursesByTimeSlot: { slot: string; range: string; count: number }[];
}

export function getDashboardDataset(
  collegeId: string | null,
  departmentId: string | null,
  semester: string
): DashboardDataset {
  const semesterFactor = semester === "2026-2학기" ? 1 : semester === "2026-1학기" ? 0.96 : 0.92;

  // Default: 글로벌정경대학 > 무역학부
  if (collegeId === "global-politics-economics" && departmentId === "trade") {
    return {
      kpis: {
        totalCourses: Math.round(64 * semesterFactor),
        totalStudents: Math.round(2840 * semesterFactor),
        avgEnrollmentRate: 94.2,
        foreignLanguageRate: 31.3,
      },
      coursesByCategory: [
        { label: "전공필수", value: 14, color: CHART_COLORS[0] },
        { label: "전공선택", value: 28, color: CHART_COLORS[1] },
        { label: "교양필수", value: 8, color: CHART_COLORS[2] },
        { label: "교양선택", value: 9, color: CHART_COLORS[3] },
        { label: "일반선택", value: 3, color: CHART_COLORS[4] },
        { label: "교직", value: 2, color: CHART_COLORS[5] },
      ],
      avgEnrollmentByCategory: [
        { label: "전공필수", value: 58, color: CHART_COLORS[0] },
        { label: "전공선택", value: 44, color: CHART_COLORS[1] },
        { label: "교양필수", value: 72, color: CHART_COLORS[2] },
        { label: "교양선택", value: 38, color: CHART_COLORS[3] },
        { label: "일반선택", value: 49, color: CHART_COLORS[4] },
        { label: "교직", value: 19, color: CHART_COLORS[5] },
      ],
      deliveryMethods: [
        { label: "대면", value: 38, color: CHART_COLORS[0] },
        { label: "비대면", value: 11, color: CHART_COLORS[1] },
        { label: "혼합", value: 9, color: CHART_COLORS[2] },
        { label: "플립러닝", value: 6, color: CHART_COLORS[3] },
      ],
      creditDistribution: [
        { label: "1학점", value: 4, color: CHART_COLORS[5] },
        { label: "2학점", value: 14, color: CHART_COLORS[2] },
        { label: "3학점", value: 41, color: CHART_COLORS[0] },
        { label: "4학점 이상", value: 5, color: CHART_COLORS[1] },
      ],
      topProfessors: [
        { name: "김성호", count: 7 },
        { name: "이정민", count: 6 },
        { name: "한지혜", count: 6 },
        { name: "박지훈", count: 5 },
        { name: "최유진", count: 5 },
        { name: "정우성", count: 4 },
        { name: "James Park", count: 4 },
        { name: "강민수", count: 3 },
      ],
      coursesByDay: [
        { day: "월", count: 14 },
        { day: "화", count: 13 },
        { day: "수", count: 15 },
        { day: "목", count: 11 },
        { day: "금", count: 9 },
        { day: "토", count: 2 },
      ],
      coursesByTimeSlot: [
        { slot: "오전", range: "09~12시", count: 21 },
        { slot: "낮", range: "12~15시", count: 18 },
        { slot: "오후", range: "15~18시", count: 17 },
        { slot: "야간", range: "18시~", count: 8 },
      ],
    };
  }

  // Scale based on "전체" vs college vs other department
  const scale = !collegeId ? 34.4 : !departmentId ? 3.8 : 0.9;
  return {
    kpis: {
      totalCourses: Math.round(64 * scale * semesterFactor),
      totalStudents: Math.round(2840 * scale * semesterFactor),
      avgEnrollmentRate: !collegeId ? 90.4 : 91.8,
      foreignLanguageRate: !collegeId ? 18.7 : 21.4,
    },
    coursesByCategory: [
      { label: "전공필수", value: Math.round(14 * scale), color: CHART_COLORS[0] },
      { label: "전공선택", value: Math.round(28 * scale), color: CHART_COLORS[1] },
      { label: "교양필수", value: Math.round(8 * scale), color: CHART_COLORS[2] },
      { label: "교양선택", value: Math.round(9 * scale), color: CHART_COLORS[3] },
      { label: "일반선택", value: Math.round(3 * scale), color: CHART_COLORS[4] },
      { label: "교직", value: Math.round(2 * scale), color: CHART_COLORS[5] },
    ],
    avgEnrollmentByCategory: [
      { label: "전공필수", value: 54, color: CHART_COLORS[0] },
      { label: "전공선택", value: 41, color: CHART_COLORS[1] },
      { label: "교양필수", value: 68, color: CHART_COLORS[2] },
      { label: "교양선택", value: 42, color: CHART_COLORS[3] },
      { label: "일반선택", value: 45, color: CHART_COLORS[4] },
      { label: "교직", value: 22, color: CHART_COLORS[5] },
    ],
    deliveryMethods: [
      { label: "대면", value: Math.round(38 * scale), color: CHART_COLORS[0] },
      { label: "비대면", value: Math.round(11 * scale), color: CHART_COLORS[1] },
      { label: "혼합", value: Math.round(9 * scale), color: CHART_COLORS[2] },
      { label: "플립러닝", value: Math.round(6 * scale), color: CHART_COLORS[3] },
    ],
    creditDistribution: [
      { label: "1학점", value: Math.round(4 * scale), color: CHART_COLORS[5] },
      { label: "2학점", value: Math.round(14 * scale), color: CHART_COLORS[2] },
      { label: "3학점", value: Math.round(41 * scale), color: CHART_COLORS[0] },
      { label: "4학점 이상", value: Math.round(5 * scale), color: CHART_COLORS[1] },
    ],
    topProfessors: [
      { name: "김성호", count: Math.max(3, Math.round(7 * Math.min(scale, 2.5))) },
      { name: "이정민", count: Math.max(3, Math.round(6 * Math.min(scale, 2.5))) },
      { name: "한지혜", count: Math.max(3, Math.round(6 * Math.min(scale, 2.5))) },
      { name: "박지훈", count: Math.max(2, Math.round(5 * Math.min(scale, 2.5))) },
      { name: "최유진", count: Math.max(2, Math.round(5 * Math.min(scale, 2.5))) },
      { name: "정우성", count: Math.max(2, Math.round(4 * Math.min(scale, 2.5))) },
      { name: "James Park", count: Math.max(2, Math.round(4 * Math.min(scale, 2.5))) },
      { name: "강민수", count: Math.max(2, Math.round(3 * Math.min(scale, 2.5))) },
    ],
    coursesByDay: [
      { day: "월", count: Math.round(14 * scale) },
      { day: "화", count: Math.round(13 * scale) },
      { day: "수", count: Math.round(15 * scale) },
      { day: "목", count: Math.round(11 * scale) },
      { day: "금", count: Math.round(9 * scale) },
      { day: "토", count: Math.round(2 * scale) },
    ],
    coursesByTimeSlot: [
      { slot: "오전", range: "09~12시", count: Math.round(21 * scale) },
      { slot: "낮", range: "12~15시", count: Math.round(18 * scale) },
      { slot: "오후", range: "15~18시", count: Math.round(17 * scale) },
      { slot: "야간", range: "18시~", count: Math.round(8 * scale) },
    ],
  };
}
