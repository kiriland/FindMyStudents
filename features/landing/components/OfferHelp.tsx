import Link from "next/link";

import { buttonClass } from "@/components/ui/button";
import CourseTag from "@/components/ui/CourseTag";
import { H2 } from "@/components/ui/typography";

/**
 * The one invitation to offer help. The button opens your own Help Offers;
 * visitors log in or sign up on the way and land there afterwards.
 */
export default function OfferHelp() {
  return (
    <section
      id="offer-help"
      aria-labelledby="offer-help-title"
      className="scroll-mt-[88px] pb-[clamp(64px,9vw,112px)]"
    >
      <div className="wrap">
        <div className="grid items-center gap-8 rounded-panel border border-brand-100 bg-brand-50 p-[clamp(28px,4.4vw,56px)] reveal md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="flex flex-col items-start">
            <h2 id="offer-help-title" className={H2}>
              Know a course well? Offer help with it.
            </h2>
            <p className="mt-3.5 max-w-[52ch] text-lg leading-relaxed text-muted">
              Add the course to your Help Offers and you’ll be listed on its
              page for students who need help. Your contact details stay private
              until you accept someone’s Connection Request.
            </p>
            <Link
              href="/profile"
              className={buttonClass({ className: "mt-6 max-sm:w-full" })}
            >
              Add your Help Offers
            </Link>
          </div>
          <div
            aria-hidden="true"
            className="hidden max-w-[260px] flex-wrap gap-2 justify-self-end md:flex"
          >
            <CourseTag code="CIS 3400" tone="outline" />
            <CourseTag code="MTH 2003" tone="outline" />
            <CourseTag code="ACC 2101" tone="outline" />
            <span className="inline-flex items-center rounded-tag border border-dashed border-brand-200 px-[9px] py-[5px] font-display text-sm leading-none font-medium text-brand-strong">
              + Add a course
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
