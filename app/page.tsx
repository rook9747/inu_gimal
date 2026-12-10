import { Suspense } from "react";
import { getAllCourses } from "@/lib/courses";
import { DashboardClient } from "@/components/dashboard/dashboard-client";

async function DashboardLoader() {
  const allCourses = await getAllCourses();
  return <DashboardClient allCourses={allCourses} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <DashboardLoader />
    </Suspense>
  );
}
