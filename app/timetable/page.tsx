import { Suspense } from "react";
import { getAllCourses } from "@/lib/courses";
import type { SidebarCollegeNode } from "@/components/dashboard/sidebar";
import { TimetableClient } from "@/components/timetable/timetable-client";

async function TimetableLoader() {
  const allCourses = await getAllCourses();

  const collegeMap = new Map<string, Set<string>>();
  const deptSet = new Set<string>();

  for (const c of allCourses) {
    const col = c.college.trim();
    const dept = c.department.trim();
    if (col) {
      if (!collegeMap.has(col)) collegeMap.set(col, new Set());
      if (dept) collegeMap.get(col)!.add(dept);
    }
    if (dept) deptSet.add(dept);
  }

  const colleges: SidebarCollegeNode[] = Array.from(collegeMap.entries()).map(
    ([name, depts]) => ({
      name,
      departments: Array.from(depts),
    })
  );

  const departments = Array.from(deptSet).sort((a, b) => a.localeCompare(b, "ko"));

  return <TimetableClient colleges={colleges} departments={departments} />;
}

export default function TimetablePage() {
  return (
    <Suspense fallback={null}>
      <TimetableLoader />
    </Suspense>
  );
}
