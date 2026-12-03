import type { Metadata } from "next";

import type { DashboardSearchParams } from "@/features/courses/components/Dashboard";

import Dashboard from "@/features/courses/components/Dashboard";

export default function DashboardPage({
  searchParams,
}: {
  searchParams: DashboardSearchParams;
}) {
  return <Dashboard searchParams={searchParams} />;
}

export const metadata: Metadata = { title: "Dashboard" };
