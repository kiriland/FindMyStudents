import { redirect } from "next/navigation";
import { Suspense } from "react";

import { loginHref } from "@/features/auth/return-to";
import { getViewer } from "@/features/profiles/profiles";

import {
  DISCOVERY_SECTION_ID,
  discoveryHref,
  readCourseQuery,
} from "../course-model";
import { CourseCardSkeleton } from "./CourseCard";
import CourseSearch from "./CourseSearch";

export type DashboardSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

function SearchLoading() {
  return (
    <div
      className="wrap pt-3.5 pb-[88px]"
      role="status"
      aria-label="Loading course search"
    >
      <div className="h-14 rounded-2xl border-[1.5px] border-line-strong bg-surface sm:h-16" />
      <div className="mt-[62px] grid gap-3.5 min-[900px]:ml-[272px] md:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <CourseCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

/**
 * The course search, for signed-in students only. The check runs on the
 * server with the verified session; a visitor is sent to log in and comes
 * back to the same search afterwards.
 */
async function SignedInCourseSearch({
  searchParams,
}: {
  searchParams: DashboardSearchParams;
}) {
  const viewer = await getViewer();
  if (!viewer) {
    const params = new URLSearchParams();
    for (const [name, value] of Object.entries(await searchParams)) {
      const first = Array.isArray(value) ? value[0] : value;
      if (first !== undefined) {
        params.set(name, first);
      }
    }
    redirect(loginHref(discoveryHref(readCourseQuery(params))));
  }
  return <CourseSearch />;
}

export default function Dashboard({
  searchParams,
}: {
  searchParams: DashboardSearchParams;
}) {
  return (
    <main id="main" className="w-full flex-1">
      <div className="wrap pt-[clamp(24px,3.4vw,40px)] pb-1">
        <h1 className="font-display text-[clamp(34px,4.4vw,52px)] leading-[1.05] font-semibold tracking-[-0.04em]">
          Dashboard
        </h1>
        <p className="mt-2.5 max-w-[56ch] text-lg text-muted">
          Search the Baruch catalogue, then open a course to see who offers
          help.
        </p>
      </div>
      <section
        id={DISCOVERY_SECTION_ID}
        aria-label="Search Baruch courses"
        className="scroll-mt-[68px]"
      >
        <Suspense fallback={<SearchLoading />}>
          <SignedInCourseSearch searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
