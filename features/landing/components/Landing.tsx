import FaqPreview from "@/features/faq/components/FaqPreview";

import About from "./About";
import Hero from "./Hero";
import HowItWorks from "./HowItWorks";
import OfferHelp from "./OfferHelp";
import WhyStudents from "./WhyStudents";

/**
 * The public homepage: an introduction to FindMyStudents. Course search is on
 * the Dashboard, reached through the hero's Find academic help button.
 */
export default function Landing() {
  return (
    <main id="main" className="w-full flex-1 overflow-x-clip">
      <Hero />
      <About />
      <HowItWorks />
      <WhyStudents />
      <OfferHelp />
      <FaqPreview />
    </main>
  );
}
