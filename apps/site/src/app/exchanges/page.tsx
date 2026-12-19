import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { PageIntro, pageContainer } from "@/components/layout/page-intro";
import { ExchangeDirectory } from "@/components/exchanges/exchange-directory";
import { ConnectorRequest } from "@/components/exchanges/connector-request";
import { docsPages } from "@/config/site";
import { EXCHANGES, EXCHANGE_COUNT } from "@/lib/exchanges";
import { CONNECTOR_CONTACT, CONNECTOR_TERMS } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Exchanges — Hummingbot",
  description: `The ${EXCHANGE_COUNT}+ centralized and decentralized exchanges Hummingbot connects to — CLOB spot & perpetual order books and AMM/CLMM DEXs, with the market types each supports.`,
  alternates: { types: { "text/markdown": "/exchanges.md" } },
};

// What an exchange pays, how long it takes and who to write to (lib/site-content).
const TERMS = CONNECTOR_TERMS;
const CONTACT = CONNECTOR_CONTACT;

/** For exchanges and protocols: what a connector costs, and where to ask for one. */
function AddYourExchange() {
  return (
    <section
      id="add-your-exchange"
      className="mt-16 grid scroll-mt-20 gap-10 rounded-2xl border border-ink-800 bg-card p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-12"
    >
      <div>
        <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-ink-400">For exchanges and protocols</p>
        <h2 className="text-balance text-3xl font-bold tracking-tight">Add your exchange</h2>
        <p className="mt-3 max-w-2xl text-pretty text-lg text-ink-400">
          A connector puts your venue in front of every Hummingbot operator. The Foundation runs the build: you
          fund it, vetted community developers build it, and the Foundation reviews it and ships it in a
          release.
        </p>

        <dl className="mt-8 flex flex-col divide-y divide-ink-800 border-y border-ink-800">
          {TERMS.map((t) => (
            <div key={t.term} className="grid gap-1 py-4 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-4">
              <dt className="pt-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400">{t.term}</dt>
              <dd>
                <span className="block text-xl font-bold tracking-tight">{t.value}</span>
                <span className="block text-sm text-ink-400">{t.note}</span>
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-base">
          <Link href={docsPages.buildConnectors} className="font-medium underline decoration-primary underline-offset-4">
            Build it yourself
          </Link>
        </p>
      </div>

      <ConnectorRequest email={CONTACT} />
    </section>
  );
}

export default function ExchangesPage() {
  return (
    <>
      <SiteHeader />
      <main className={`${pageContainer} flex-1 pb-16`}>
        <PageIntro
          title={<span className="brand-highlight text-primary">Exchanges</span>}
          lede={
            <>
              Hummingbot connects to {EXCHANGE_COUNT}+ centralized and decentralized exchanges. The same strategies
              run across CLOB spot &amp; perpetual order books and AMM/CLMM DEXs. Pick an exchange to read its
              connector docs.
            </>
          }
          aside={
            <Link
              href="#add-your-exchange"
              data-cta="exchanges-add-yours"
              className="group flex flex-col gap-1 rounded-xl border border-primary/40 bg-card p-5 transition-colors hover:border-primary"
            >
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Run an exchange?
              </span>
              <span className="text-lg font-bold tracking-tight">Request a connector →</span>
              <span className="text-sm text-muted-foreground">$10,000–25,000 · 7–12 weeks · year 1 maintenance included</span>
            </Link>
          }
        />

        <ExchangeDirectory exchanges={EXCHANGES} />

        <AddYourExchange />
      </main>
      <SiteFooter />
    </>
  );
}
