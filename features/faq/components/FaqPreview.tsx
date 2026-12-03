import Link from "next/link";

import { LINK_CLASS } from "@/components/ui/button";
import { H2, LEDE } from "@/components/ui/typography";

import { FAQ, FEATURED_QUESTIONS } from "../faq";
import FaqItem from "./FaqItem";

const QUESTION_COUNT = FAQ.reduce(
  (total, group) => total + group.items.length,
  0,
);

/** A few common questions on the homepage, with a link to the rest on /faq. */
export default function FaqPreview() {
  return (
    <section
      aria-labelledby="questions-title"
      className="border-t border-line bg-surface py-[clamp(56px,8vw,96px)]"
    >
      <div className="wrap grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <h2 id="questions-title" className={H2}>
            Questions
          </h2>
          <p className={LEDE}>
            Quick answers about searching, Help Offers and who sees what.
          </p>
          <Link href="/faq" className={`${LINK_CLASS} mt-5 inline-block`}>
            See all {QUESTION_COUNT} questions
          </Link>
        </div>
        <div>
          {FEATURED_QUESTIONS.map((item) => (
            <FaqItem key={item.question} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
