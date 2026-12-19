import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { DocSection, PageIntro, pageContainer } from "@/components/layout/page-intro";
import { urls } from "@/config/site";

export const metadata: Metadata = {
  title: "About — Hummingbot",
  description:
    "Hummingbot Foundation: a not-for-profit maintaining the open source Hummingbot codebase, the HBOT governance token, and a community-driven development process.",
};

const principles = [
  { title: "Open source", body: "The Hummingbot codebase is publicly available, auditable, and free." },
  { title: "Modular", body: "Modules can be independently built, used, and maintained by the community." },
  { title: "Extensible", body: "Build any trading strategy on any exchange and blockchain." },
  { title: "All levels", body: "Designed for individuals and professional trading firms alike." },
];

const directors = [
  {
    name: "Michael Feng",
    role: "Chairman & CEO",
    bio: "Co-founder and CEO of Hummingbot; previously co-founded CoinAlpha. Earlier, traded structured credit at investment banks. MIT and Stanford.",
  },
  {
    name: "Carlo Las Marias",
    role: "Director",
    bio: "Co-founder of Hummingbot; previously co-founder and CTO of CoinAlpha. Engineering and product roles before crypto. MIT.",
  },
  {
    name: "Fernando Martinez",
    role: "Director",
    bio: "Leads connector development and developer relations at Hummingbot Foundation.",
  },
];

const govSteps = [
  { n: "1", title: "Propose", body: "Anyone submits a Hummingbot Improvement Proposal (HIP) to the governance forum." },
  { n: "2", title: "Poll", body: "Approved proposals become Snapshot polls at the start of each month." },
  { n: "3", title: "Vote", body: "HBOT holders vote over roughly a one-week period — one HBOT, one vote." },
  { n: "4", title: "Execute", body: "The Foundation executes the decisions the community votes for." },
];

const textLink = "font-medium underline decoration-primary underline-offset-4";

function SectionLink({ href, children, external }: { href: string; children: React.ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="mt-5 inline-flex items-center gap-1 text-base font-medium text-foreground underline decoration-primary underline-offset-4 hover:decoration-2"
    >
      {children}
      <ArrowRight className="size-4" aria-hidden="true" />
    </a>
  );
}

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className={`${pageContainer} flex-1 pb-16`}>
        <PageIntro
          title={
            <>
              A <span className="brand-highlight text-primary">community-governed</span> open source project
            </>
          }
          lede="Hummingbot is built in the open and steered by the people who use it: maintained by the Foundation, funded by bounties, and directed by HBOT governance."
        />

        <DocSection id="foundation" title="Foundation">
          <p className="text-pretty text-base leading-relaxed text-muted-foreground">
            Hummingbot Foundation is a not-for-profit established in the Cayman Islands. Its mission is to democratize
            high-frequency trading by maintaining the open source Hummingbot code repository and the HBOT governance
            system, making sophisticated trading strategies accessible to everyone.
          </p>
          <dl className="mt-6 grid gap-x-8 sm:grid-cols-2">
            {principles.map((p) => (
              <div key={p.title} className="border-t border-border py-4">
                <dt className="font-semibold">{p.title}</dt>
                <dd className="mt-1 text-sm text-muted-foreground text-pretty">{p.body}</dd>
              </div>
            ))}
          </dl>
          <SectionLink href="https://github.com/hummingbot/governance" external>
            Foundation governance forum
          </SectionLink>
        </DocSection>

        <DocSection id="history" title="History">
          <p className="text-pretty text-base leading-relaxed text-muted-foreground">
            Hummingbot was built and open sourced by CoinAlpha in April 2019, with a modular architecture that let
            outside developers contribute exchange connectors and strategies to a shared, community-maintained
            codebase. In December 2021, CoinAlpha spun off the Hummingbot Foundation as an independent open source
            entity to maintain the repository and run a community governance system built around the HBOT token.
          </p>
          <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-base">
            <a href={`${urls.blog}/hummingbot-whitepaper`} className={textLink}>
              Hummingbot whitepaper
            </a>
            <a href={`${urls.blog}/from-hedge-fund-to-market-making-bot-the-hummingbot-origin-story`} className={textLink}>
              Origin story
            </a>
            <a href={`${urls.blog}/introducing-the-hummingbot-foundation`} className={textLink}>
              Introducing the Foundation
            </a>
          </p>
        </DocSection>

        <DocSection id="hbot" title="HBOT token">
          <p className="text-pretty text-base leading-relaxed text-muted-foreground">
            HBOT is the governance token of the Hummingbot ecosystem: a standard ERC-20 on Ethereum mainnet with a fixed
            supply of 1,000,000,000 (no further minting). Holders submit and vote on proposals that decide how the
            Foundation allocates its resources. It&apos;s distributed to the community through bounties, contribution
            rewards and ecosystem grants.
          </p>
          <SectionLink href="https://etherscan.io/token/0xe5097d9baeafb89f9bcb78c9290d545db5f9e9cb" external>
            HBOT contract on Etherscan
          </SectionLink>
        </DocSection>

        <DocSection
          id="governance"
          title="Governance"
          intro="Decisions are made on-chain via Snapshot, every month: connector approvals, feature priorities, budget allocation and changes to the process itself."
        >
          <ol className="divide-y divide-border border-y border-border">
            {govSteps.map((s) => (
              <li key={s.n} className="grid grid-cols-[2rem_6.5rem_minmax(0,1fr)] items-baseline gap-3 py-4">
                <span className="font-mono text-sm text-muted-foreground">0{s.n}</span>
                <span className="font-semibold">{s.title}</span>
                <span className="text-base text-muted-foreground">{s.body}</span>
              </li>
            ))}
          </ol>
          <SectionLink href="https://snapshot.org/#/hbot.eth" external>
            Snapshot voting space
          </SectionLink>
        </DocSection>

        <DocSection
          id="board"
          title="Board of Directors"
          intro="Responsible for the Foundation's strategic direction, oversight, and adherence to its bylaws and the community governance process."
        >
          <dl className="divide-y divide-border border-y border-border">
            {directors.map((d) => (
              <div key={d.name} className="grid gap-1 py-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-3">
                <dt>
                  <span className="block font-semibold">{d.name}</span>
                  <span className="text-sm text-muted-foreground">{d.role}</span>
                </dt>
                <dd className="text-base text-muted-foreground text-pretty">{d.bio}</dd>
              </div>
            ))}
          </dl>
        </DocSection>
      </main>
      <SiteFooter />
    </>
  );
}
