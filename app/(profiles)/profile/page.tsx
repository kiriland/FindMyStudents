import type { Metadata } from "next";

import { redirect } from "next/navigation";
import { Suspense } from "react";

import { loginHref } from "@/features/auth/return-to";
import { getSignedInStudent } from "@/features/auth/server-session";
import { profileHref } from "@/features/profiles/profile-model";

// Help Offers on your own Profile (HelpOfferEditor's heading).
const HELP_OFFERS_ANCHOR = "#profile-help-offers";

/**
 * A stable link to your own Help Offers, for pages that don't know who you
 * are, such as the homepage's Offer help section. Visitors log in or sign up
 * first and come back here. The Profile page itself still decides what to show.
 */
async function ToOwnHelpOffers(): Promise<never> {
  const student = await getSignedInStudent();
  if (!student) {
    redirect(loginHref("/profile"));
  }
  redirect(`${profileHref(student.id)}${HELP_OFFERS_ANCHOR}`);
}

export default function OwnProfilePage() {
  return (
    <main id="main" className="w-full flex-1">
      <Suspense>
        <ToOwnHelpOffers />
      </Suspense>
    </main>
  );
}

export const metadata: Metadata = { title: "Your profile" };
