import type { Metadata } from "next";

import Faq from "@/features/faq/components/Faq";

export default function FaqPage() {
  return <Faq />;
}

export const metadata: Metadata = { title: "Questions" };
