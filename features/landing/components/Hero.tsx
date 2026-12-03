import Link from "next/link";

import { buttonClass } from "@/components/ui/button";
import { discoveryHref } from "@/features/courses/course-model";

/**
 * The headline, what FindMyStudents is for, and the one way in: Find academic
 * help opens the Dashboard, which asks visitors to log in or sign up first and
 * brings them back afterwards.
 */
export default function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="pt-[clamp(28px,5vw,72px)] pb-[clamp(40px,6vw,80px)]"
    >
      <div className="wrap text-center">
        <h1
          id="hero-title"
          className="font-display text-[clamp(32px,4.6vw,60px)] leading-[1.02] font-semibold tracking-[-0.04em] [text-wrap:initial]"
        >
          <span className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
            <span className="inline-block animate-rise">
              Find a Baruch student
            </span>
          </span>
          <span className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
            <span className="inline-block animate-rise [animation-delay:90ms]">
              who can help
            </span>
          </span>
        </h1>

        <p className="mx-auto mt-[clamp(22px,2.6vw,32px)] max-w-[60ch] animate-fade-up text-[clamp(16px,1.4vw,18px)] leading-relaxed text-muted [animation-delay:700ms]">
          FindMyStudents connects Baruch College students with classmates who
          offer help with specific courses.{" "}
          <strong className="font-semibold text-ink">
            Search any course in the catalogue
          </strong>
          , see who has volunteered to help with it, and get to know them
          through their profile.
        </p>

        <div className="mt-[clamp(24px,3vw,36px)] animate-fade-up [animation-delay:880ms]">
          <Link
            href={discoveryHref()}
            className={buttonClass({ size: "lg", className: "max-sm:w-full" })}
          >
            Find academic help
          </Link>
        </div>
      </div>
    </section>
  );
}
