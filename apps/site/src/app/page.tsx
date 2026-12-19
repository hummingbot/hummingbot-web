import type { Metadata } from "next";
import { urls } from "@/config/site";
import { SITE_URL } from "@/lib/site-content";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Hero } from "@/components/home/hero";
import { ValidationSection } from "@/components/home/validation-section";
import { BookSection } from "@/components/home/book-section";
import { PersonasSection } from "@/components/home/personas-section";
import { WhatIsSection } from "@/components/home/what-is-section";
import { StrategiesSection } from "@/components/home/strategies-section";
import { BotcampSection } from "@/components/home/botcamp-section";

/**
 * The home, in the Phase 1 order (GEN-2142):
 * 1. Install (Hummingbot Client / Condor) + run a market making bot
 * 2. Validation (reported volume, exchanges, backers)
 * 3. Pure market making (interactive order book preview, settings, safety)
 * 4. Who runs Hummingbot (4 core user personas)
 * 5. What is Hummingbot (dark band: Client, API, Gateway, Condor + pmm_simple)
 * 6. Botcamp's Strategy Library
 * 7. Botcamp: learn it or hand it off + 2027 community calendar
 */
export const metadata: Metadata = {
  alternates: { types: { "text/markdown": "/index.md" } },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "Hummingbot Foundation",
      url: SITE_URL,
      logo: `${SITE_URL}/brand/marks/logo-color.png`,
      sameAs: [urls.github, urls.discord, urls.x, urls.youtube],
    },
    {
      "@type": "SoftwareApplication",
      name: "Hummingbot",
      applicationCategory: "FinanceApplication",
      operatingSystem: "macOS, Linux, Windows (WSL2)",
      description:
        "The open source framework for market makers: run automated market making and trading strategies on centralized and decentralized exchanges, from your own server.",
      url: SITE_URL,
      downloadUrl: urls.github,
      license: "https://www.apache.org/licenses/LICENSE-2.0",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <SiteHeader />
      <main id="main-content" className="flex flex-1 flex-col">
        <Hero />
        <ValidationSection />
        <BookSection />
        <PersonasSection />
        <WhatIsSection />
        <StrategiesSection />
        <BotcampSection />
      </main>
      <SiteFooter />
    </>
  );
}
