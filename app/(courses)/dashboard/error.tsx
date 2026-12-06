"use client";

import { buttonClass } from "@/components/ui/button";

/** When the Dashboard can't check the session or load, for example during an outage. */
export default function Error({ retry }: { retry: () => void }) {
  return (
    <main id="main" className="wrap flex w-full flex-1 items-center py-20">
      <div
        role="alert"
        className="mx-auto max-w-[520px] rounded-card border border-dashed border-line-strong bg-surface px-6 py-12 text-center"
      >
        <h1 className="font-display text-xl font-semibold">
          Couldn’t open your Dashboard
        </h1>
        <p className="mx-auto mt-2 mb-5 max-w-[44ch] text-muted">
          Something went wrong on our side. Please try again in a moment.
        </p>
        <button className={buttonClass()} type="button" onClick={retry}>
          Try again
        </button>
      </div>
    </main>
  );
}
