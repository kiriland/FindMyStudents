import type { FaqQuestion } from "../faq";

/** One question as a disclosure: the question toggles its answer. */
export default function FaqItem({ item }: { item: FaqQuestion }) {
  return (
    <details className="group details-smooth border-b border-line">
      <summary className="flex cursor-pointer items-center justify-between gap-4 py-[18px] font-display text-lg leading-[1.35] font-medium tracking-[-0.01em] transition-colors duration-150 group-open:text-brand-strong hover:text-brand-strong">
        {item.question}
        <span
          aria-hidden="true"
          className="relative size-[18px] flex-none transition-transform duration-250 ease-soft group-open:rotate-45 before:absolute before:inset-x-0 before:top-2 before:h-0.5 before:rounded-[1px] before:bg-current before:content-[''] after:absolute after:inset-x-0 after:top-2 after:h-0.5 after:rotate-90 after:rounded-[1px] after:bg-current after:content-['']"
        />
      </summary>
      <p className="max-w-[62ch] pb-5 text-[17px] leading-relaxed text-muted">
        {item.answer}
      </p>
    </details>
  );
}
