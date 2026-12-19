import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import { ArrowRight, BadgeCheck, Gauge, Globe, Handshake, Heart, Linkedin, Repeat2, ShieldCheck, Twitter } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { DotField, Glow, Grain, Rings } from "@/components/solutions/backgrounds";
import { PartnerMarquee } from "@/components/solutions/partner-marquee";
import { RandomDots } from "@/components/solutions/random-dots";
import { REPORTED } from "@/lib/reporting-headline";
import { SOLUTIONS_EMAIL, SOLUTIONS_SUBJECT } from "@/lib/site-content";
import { EXCHANGE_COUNT } from "@/lib/exchanges";

/**
 * Botcamp Solutions, ported from botcamp.xyz/solutions with its layout and
 * motifs (full-window hero with rings and pinging dots, centered section
 * heads, the venue marquee, the always-dark "Dark Forest" band), recolored
 * from Botcamp's orange/purple/amber to Hummingbot's teal and cyan. The stats
 * come from the same sources as the rest of this site so the numbers agree.
 */

const DESCRIPTION =
  "Botcamp Solutions builds liquidity infrastructure and solutions for leading institutions: white-glove market making across centralized and decentralized markets.";

export const metadata: Metadata = {
  title: "Custom Liquidity Solutions — Hummingbot",
  description: DESCRIPTION,
  alternates: { types: { "text/markdown": "/solutions.md" } },
};

const EMAIL = SOLUTIONS_EMAIL;
const CONTACT = `mailto:${EMAIL}?subject=${encodeURIComponent(SOLUTIONS_SUBJECT)}`;

// Hummingbot's accents for Botcamp's tinted bands: teal (primary) and cyan.
const teal = (a: number) => `hsl(var(--primary) / ${a})`;
const cyan = (a: number) => `color-mix(in srgb, var(--brand-cyan) ${a * 100}%, transparent)`;

const CLIENTS = [
  {
    name: "Ripple",
    href: "https://ripple.com/",
    descriptor: "Infrastructure",
    logo: "/solutions/clients/ripple.png",
    quote:
      "Botcamp's XRPLiquid platform drives real volume and liquidity into key pairs on the XRP Ledger, strengthening the on-chain trading experience.",
    person: { name: "Luke Judges", title: "Partnerships", company: "Ripple Labs", photo: "/solutions/people/luke-judges.jpg", x: "https://x.com/luke_judges" },
  },
  {
    name: "MetaDAO",
    href: "https://www.metadao.fi/",
    descriptor: "Advisory",
    logo: "/solutions/clients/metadao.png",
    quote:
      "Botcamp helps the projects in our ecosystem understand how to navigate the liquidity landscape — from LP strategies to exchange listings.",
    person: { name: "Kollan House", title: "COO & Co-founder", company: "MetaDAO", photo: "/solutions/people/kollan-house.jpg", x: "https://x.com/metanallok" },
  },
  {
    name: "USDM1",
    href: "https://usdm1.com/",
    descriptor: "Liquidity Provision",
    logo: "/solutions/clients/usdm1.png",
    quote:
      "Botcamp ensures deep, institutional-grade liquidity for the USDM1 sovereign bond across multiple venues, with the transparency and clarity needed to scale.",
    person: { name: "Mark Lurie", title: "CEO & Co-founder", company: "M1X Global", photo: "/solutions/people/mark-lurie.jpg", x: "https://x.com/MarkLurie" },
  },
];

const PRINCIPALS = [
  {
    name: "Michael Feng",
    role: "Co-founder, Hummingbot",
    bio: "Michael co-founded CoinAlpha, the company behind Hummingbot, and wrote the Hummingbot whitepaper in 2019. Previously, he spent 7 years in credit derivatives at JPMorgan and Citigroup.",
    image: "/solutions/people/michael-feng.webp",
    linkedin: "https://www.linkedin.com/in/fengtality/",
    x: "https://x.com/fengtality",
  },
  {
    name: "Federico Cardoso",
    role: "CTO, Hummingbot Foundation",
    bio: "Federico is the CTO of Hummingbot Foundation and teaches Machine Learning and Big Data at the University of Buenos Aires. Previously, he was a quant trader at CTF Capital.",
    image: "/solutions/people/federico-cardoso.webp",
    linkedin: "https://www.linkedin.com/in/federico-cardoso-977ba13a/",
    x: "https://x.com/cardosofede",
  },
];

const CAPABILITIES = [
  {
    icon: Globe,
    title: "Global Coverage",
    description: "Every major CEX and DEX — deep, two-sided liquidity wherever your token trades.",
    color: "var(--brand-cyan)",
  },
  {
    icon: Handshake,
    title: "Full Service",
    description: "A boutique approach with custom liquidity solutions tailored to your needs.",
    color: "hsl(var(--primary))",
  },
  {
    icon: ShieldCheck,
    title: "Trust & Security",
    description: "Open source Hummingbot infrastructure running bespoke strategies we design for you.",
    color: "var(--brand-teal)",
  },
];

const TWEET = {
  url: "https://x.com/cardosofede/status/2065901384612847707",
  name: "Fede Cardoso",
  handle: "cardosofede",
  avatar: "/solutions/people/fede-cardoso.jpg",
  date: "Jun 13, 2026",
  text: "1/ This is the full story of how I found a JupiterZ RFQ vulnerability, extracted ~$45k in a controlled white-hat test, returned the funds, and worked with the teams involved to get the issue fixed and safely back in production.\n\nThe One-Byte Heist 🧵",
  likes: "144",
  retweets: "19",
};

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary">{children}</p>;
}

function ContactButton() {
  return (
    <a
      href={CONTACT}
      data-cta="solutions-contact"
      className="group inline-flex h-12 items-center justify-center rounded-md bg-primary px-8 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
    >
      Contact Us
      <ArrowRight className="ml-2 size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </a>
  );
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="mt-6 space-y-3">
      {items.map((point) => (
        <li key={point} className="flex items-start gap-3 text-sm text-foreground md:text-base">
          <Gauge className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          {point}
        </li>
      ))}
    </ul>
  );
}

export default function SolutionsPage() {
  const stats = [
    { value: "24/7/365", label: "Markets operated, worldwide" },
    { value: `${EXCHANGE_COUNT}+`, label: "CEX & DEX exchanges supported" },
    { value: REPORTED.volume, label: "Traded through Hummingbot" },
  ];

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {/* Hero — full window: concentric rings and pinging dots */}
        <section
          className="relative flex min-h-[calc(100svh-4rem)] w-full items-center overflow-hidden border-b border-border"
          style={{ background: `linear-gradient(to bottom, ${teal(0.08)}, hsl(var(--background)) 55%)` }}
        >
          <Rings at="50% 50%" gap={120} opacity={0.16} width={1.5} />
          <RandomDots />
          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-24 text-center md:px-6">
            <div className="mx-auto max-w-4xl">
              <div className="mb-6 flex justify-center">
                <a
                  href="https://x.com/fengtality/status/2067720614098731210"
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <Twitter className="size-4" aria-hidden="true" />
                  <span>Read announcement post</span>
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              </div>
              <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                Liquidity Everywhere
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground md:text-xl">
                Custom liquidity solutions on any CEX, DEX, and chain. From the team that built Hummingbot.
              </p>
              <div className="mt-10 flex justify-center">
                <ContactButton />
              </div>
            </div>
          </div>
        </section>

        {/* Who we serve */}
        <section
          id="who-we-serve"
          className="relative w-full overflow-hidden py-16 md:py-24"
          style={{ background: `linear-gradient(to bottom, ${cyan(0.07)}, hsl(var(--background)) 60%)` }}
        >
          <Rings at="12% 8%" gap={72} opacity={0.05} />
          <Glow className="-top-24 left-0 h-80 w-80" style={{ background: cyan(0.12) }} />
          <Glow className="right-0 top-1/2 h-72 w-72" style={{ background: teal(0.06) }} />
          <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-6">
            <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
              <Eyebrow>Who We Serve</Eyebrow>
              <h2 className="text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
                Trusted across the crypto ecosystem.
              </h2>
              <p className="mt-4 text-base text-muted-foreground md:text-lg">
                Our partners range from enterprise blockchains to innovative protocols and issuers.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {CLIENTS.map((c) => (
                <figure key={c.name} className="flex flex-col rounded-xl border border-border bg-card p-7">
                  <div className="flex h-14 items-center gap-3">
                    <Image src={c.logo} alt={`${c.name} logo`} width={40} height={40} className="size-10 rounded-lg object-contain" />
                    <span className="text-2xl font-bold tracking-tight">{c.name}</span>
                  </div>
                  <p className="mt-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                    {c.descriptor}
                  </p>
                  <blockquote className="mt-4 flex-1 text-sm leading-relaxed">&ldquo;{c.quote}&rdquo;</blockquote>
                  <figcaption className="mt-7 flex items-center gap-3 border-t border-border pt-5">
                    <Image src={c.person.photo} alt={c.person.name} width={40} height={40} className="size-10 shrink-0 rounded-full object-cover" />
                    <div>
                      <a href={c.person.x} target="_blank" rel="noreferrer" className="text-sm font-semibold transition-colors hover:text-primary">
                        {c.person.name}
                      </a>
                      <p className="text-xs text-muted-foreground">
                        {c.person.title} ·{" "}
                        <a href={c.href} target="_blank" rel="noreferrer" className="transition-colors hover:text-primary">
                          {c.person.company}
                        </a>
                      </p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>

            <div className="mt-14 md:mt-20">
              <p className="mb-8 text-center font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                Liquidity across centralized and decentralized venues
              </p>
              <PartnerMarquee />
            </div>
          </div>
        </section>

        {/* Visibility — radar rings sweeping from the data card */}
        <section
          id="visibility"
          className="relative w-full overflow-hidden border-y border-border py-16 md:py-24"
          style={{ background: `linear-gradient(to bottom right, ${cyan(0.1)}, hsl(var(--background)) 50%, ${teal(0.07)})` }}
        >
          <Rings at="82% 50%" gap={56} opacity={0.06} />
          <Glow className="right-0 top-1/2 h-80 w-80 -translate-y-1/2" style={{ background: cyan(0.08) }} />
          <Grain id="solutions-visibility-grain" opacity={0.4} />
          <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-6">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <Eyebrow>Visibility & Control</Eyebrow>
                <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Full visibility and tailored reporting.</h2>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
                  Regular Telegram reports provide real-time visibility into liquidity depth, volumes, spreads, and
                  market share across venues and strategies — so you always know how your markets are performing.
                </p>
                <Points
                  items={[
                    "Real-time depth, spread, and volume metrics per venue",
                    "Market-share tracking across CEX and DEX",
                    "Open-source strategies — no black boxes",
                  ]}
                />
              </div>

              <div className="rounded-xl border border-border bg-background p-7 md:p-9">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- small brand marks, as on the home */}
                  <img src="/brand/marks/hummingbot-icon-dark.png" alt="" className="h-7 w-auto [[data-theme=light]_&]:hidden" />
                  {/* eslint-disable-next-line @next/next/no-img-element -- small brand marks, as on the home */}
                  <img src="/brand/marks/hummingbot-icon-light.png" alt="" className="hidden h-7 w-auto [[data-theme=light]_&]:block" />
                  <p className="text-lg font-bold tracking-tight">Built on open infrastructure</p>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
                  Our liquidity programs run on Hummingbot — the leading open-source framework for market making and
                  algorithmic trading. You get institutional-grade execution with the transparency, auditability, and
                  control of open source.
                </p>
                <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-border pt-6">
                  {stats.map((s) => (
                    <div key={s.label} className="flex flex-col-reverse">
                      <dt className="mt-1 text-xs text-muted-foreground">{s.label}</dt>
                      <dd className="font-mono text-xl font-bold tabular-nums">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* Dark Forest — always dark, with prominent radar rings */}
        <section id="on-chain" className="force-dark relative w-full overflow-hidden border-y border-border bg-ink-950 py-16 md:py-24">
          <Rings at="50% 50%" gap={56} opacity={0.2} />
          <Glow className="bottom-0 left-1/4 h-96 w-96" style={{ background: cyan(0.18) }} />
          <Glow className="right-1/4 top-0 h-80 w-80" style={{ background: teal(0.12) }} />
          <Grain id="solutions-forest-grain" opacity={0.5} />
          <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-6">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <a
                href={TWEET.url}
                target="_blank"
                rel="noreferrer"
                className="group order-2 block rounded-xl border border-border bg-background p-7 transition-colors hover:border-primary/50 lg:order-1"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Image src={TWEET.avatar} alt={TWEET.name} width={48} height={48} className="size-12 shrink-0 rounded-full object-cover" />
                    <div className="leading-tight">
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-bold">{TWEET.name}</span>
                        <BadgeCheck className="size-4 text-primary" aria-hidden="true" />
                      </div>
                      <span className="text-sm text-muted-foreground">@{TWEET.handle}</span>
                    </div>
                  </div>
                  <Twitter className="size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden="true" />
                </div>
                <p className="mt-4 whitespace-pre-line text-base leading-relaxed">{TWEET.text}</p>
                <div className="mt-5 flex items-center gap-5 border-t border-border pt-4 text-xs text-muted-foreground">
                  <span>{TWEET.date}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Heart className="size-3.5" aria-hidden="true" />
                    {TWEET.likes}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Repeat2 className="size-4" aria-hidden="true" />
                    {TWEET.retweets}
                  </span>
                  <span className="ml-auto inline-flex items-center gap-1 font-medium text-primary group-hover:underline">
                    Read on X
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </a>

              <div className="order-1 lg:order-2">
                <Eyebrow>On-Chain Expertise</Eyebrow>
                <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Experience navigating the Dark Forest.</h2>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
                  We operate at the frontier of on-chain high-frequency trading — building and running low-latency
                  strategies across Solana and EVM venues, from RFQ systems to AMMs and order books.
                </p>
                <Points
                  items={[
                    "Low-latency execution across Solana and EVM DEXs",
                    "RFQ, AMM, and on-chain order-book market making",
                    "Protocol-level security and MEV awareness",
                  ]}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Principals — quiet center-fading dot field */}
        <section id="principals" className="relative w-full overflow-hidden border-t border-border py-16 md:py-24">
          <DotField fade="center" size={24} opacity={0.05} />
          <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-6">
            <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
              <Eyebrow>Principals</Eyebrow>
              <h2 className="text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">Led by the team that built Hummingbot.</h2>
              <p className="mt-4 text-base text-muted-foreground md:text-lg">
                You work directly with the people who created the open-source framework that powers market making
                across the industry.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {PRINCIPALS.map((p) => (
                <div key={p.name} className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-start md:p-7">
                  <Image src={p.image} alt={p.name} width={96} height={96} className="size-24 shrink-0 rounded-xl object-cover" />
                  <div>
                    <h3 className="text-xl font-bold tracking-tight">{p.name}</h3>
                    <p className="font-mono text-xs uppercase tracking-wider text-primary">{p.role}</p>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.bio}</p>
                    <div className="mt-4 flex items-center gap-3">
                      <a href={p.linkedin} target="_blank" rel="noreferrer" aria-label={`${p.name} on LinkedIn`} className="text-muted-foreground transition-colors hover:text-primary">
                        <Linkedin className="size-5" aria-hidden="true" />
                      </a>
                      <a href={p.x} target="_blank" rel="noreferrer" aria-label={`${p.name} on X`} className="text-muted-foreground transition-colors hover:text-primary">
                        <Twitter className="size-5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* White glove service and the closing call to action */}
        <section
          id="contact"
          className="relative w-full overflow-hidden border-t border-border py-20 md:py-28"
          style={{ background: `linear-gradient(to bottom, ${teal(0.08)}, hsl(var(--background)) 50%, ${cyan(0.06)})` }}
        >
          <Rings at="50% 40%" gap={64} opacity={0.05} />
          <Glow className="-top-32 left-1/2 h-80 w-80 -translate-x-1/2" style={{ background: teal(0.1) }} />
          <Grain id="solutions-cta-grain" opacity={0.4} />
          <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-6">
            <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
              <Eyebrow>White Glove Service</Eyebrow>
              <h2 className="text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
                Liquidity, handled with trust and transparency.
              </h2>
            </div>

            <div className="overflow-hidden rounded-xl border border-border bg-card md:grid md:grid-cols-3 md:divide-x md:divide-border">
              {CAPABILITIES.map(({ icon: Icon, title, description, color }) => (
                <div key={title} className="border-b border-border p-8 last:border-b-0 md:border-b-0">
                  <div
                    className="inline-flex rounded-lg p-2.5"
                    style={{ color, background: `color-mix(in srgb, ${color} 10%, transparent)` }}
                  >
                    <Icon className="size-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
                </div>
              ))}
            </div>

            <div className="mx-auto mt-12 max-w-3xl text-center md:mt-16">
              <div className="flex justify-center">
                <ContactButton />
              </div>
              <p className="mt-5 text-sm text-muted-foreground">
                Prefer email?{" "}
                <a href={`mailto:${EMAIL}`} className="text-primary hover:underline">
                  {EMAIL}
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
