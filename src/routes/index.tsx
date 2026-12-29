import { createFileRoute } from "@tanstack/react-router";

import { BeforeAfter } from "@/components/before-after";
import { ConciergeProvider } from "@/components/concierge-provider";
import { Hero } from "@/components/hero";
import { InvestmentCalculator } from "@/components/investment-calculator";
import { ReviewsFaq } from "@/components/reviews-faq";
import { RoofStudio } from "@/components/roof-studio";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SystemsBento } from "@/components/systems-bento";
import { TrustStrip } from "@/components/trust-strip";

const TITLE = "SW Developers | Architectural Roofing & 3D Roof Studio";
const DESCRIPTION =
  "GAF Master Elite® architectural roofing for luxury estates across Texas and the UK. Explore our interactive 3D Drone Roof Studio, compare 10 signature roof colours, and get an instant investment estimate.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <ConciergeProvider>
      <SiteHeader />
      <main>
        <Hero />
        <TrustStrip />
        <RoofStudio />
        <BeforeAfter />
        <SystemsBento />
        <InvestmentCalculator />
        <ReviewsFaq />
      </main>
      <SiteFooter />
    </ConciergeProvider>
  );
}
