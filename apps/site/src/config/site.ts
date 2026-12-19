/** Single source of truth for marketing-site config: nav, socials, links. */

// The docs live in this site (/docs, rendered by lib/docs.ts from the
// hummingbot-site checkout). The Hub isn't live yet; override with
// NEXT_PUBLIC_HUB_URL to point at a local instance.
const DOCS = "/docs";
const HUB = process.env.NEXT_PUBLIC_HUB_URL ?? "https://hub.hummingbot.org";

export const urls = {
  docs: DOCS,
  blog: "/blog",
  releases: `${DOCS}/release-notes`,
  exchanges: "/exchanges",
  exchangesDocs: `${DOCS}/exchanges`,
  hub: HUB,
  github: "https://github.com/hummingbot/hummingbot",
  discord: "https://discord.gg/hummingbot",
  x: "https://x.com/_hummingbot",
  youtube: "https://youtube.com/@hummingbot",
  education: "https://www.botcamp.xyz",
  // Botcamp's Strategy Library: strategies and agents that clone into Condor.
  strategyLibrary: "https://www.botcamp.xyz/strategies",
  // Botcamp Solutions: market making run for token projects and exchanges, on this site.
  solutions: "/solutions",
  hackathons: "https://www.botcamp.xyz/hackathons",
  // Live volume reported by Hummingbot instances.
  reporting: "https://reporting.hummingbot.org",
  rewards: "https://xrpliquid.com",
  install: "/install.sh",
  condorInstall: "/condor.sh",
} as const;

/** Docs pages the home and the header link to. */
export const docsPages = {
  // The site's own guide (/get-started) is parked in app/_parked for now.
  installation: `${DOCS}/installation`,
  controllers: `${DOCS}/strategies/v2-strategies/controllers`,
  hummingbotApi: `${DOCS}/hummingbot-api`,
  condor: `${DOCS}/condor`,
  clientQuickstart: `${DOCS}/installation/hummingbot-client`,
  condorQuickstart: `${DOCS}/installation/condor`,
  hbotCli: `${DOCS}/client/hbot-cli`,
  pureMarketMaking: `${DOCS}/strategies/v1-strategies/pure-market-making`,
  buildConnectors: `${DOCS}/connectors/connectors`,
  connectKeys: `${DOCS}/client/connect`,
  killSwitch: `${DOCS}/client/global-configs/kill-switch`,
  paperTrade: `${DOCS}/client/global-configs/paper-trade`,
} as const;

export type NavItem = {
  label: string;
  href: string;
  external?: boolean;
  children?: { label: string; href: string; description?: string }[];
};

export const nav: NavItem[] = [
  {
    label: "Docs",
    href: urls.docs,
    children: [
      { label: "Hummingbot", href: urls.docs, description: "Framework, strategies & connectors" },
      { label: "Condor", href: `${DOCS}/condor`, description: "Run and tune your bots from Claude or Telegram" },
    ],
  },
  { label: "Exchanges", href: "/exchanges" },
  // Both live on Botcamp and open there. Named for what's inside, not for
  // Botcamp, which a newcomer may not know.
  { label: "Strategies", href: urls.strategyLibrary, external: true },
  { label: "Learn", href: urls.education, external: true },
  { label: "Reporting", href: "/reporting" },
  { label: "Solutions", href: urls.solutions },
  {
    label: "About",
    href: "/about",
    children: [
      { label: "Foundation", href: "/about", description: "Mission, history, governance & team" },
      { label: "Community", href: "/community", description: "Discord, certification & rewards" },
      { label: "Blog", href: "/blog", description: "Releases, guides and announcements" },
    ],
  },
];

/** The hero's main button: the docs' installation page. (The header has no
 *  button while the get-started guide is parked.) */
export const primaryCta = { label: "Get started", href: docsPages.installation } as const;

/** Pages the header doesn't link to, in the footer. Nothing in the header is repeated here. */
export const footerLinks: { label: string; href: string }[] = [];

export const announcement = {
  text: "Introducing Condor 🦅 — The Open Source Harness for Trading Agents",
  href: `${urls.blog}/introducing-condor`,
} as const;

export const githubOrg = "hummingbot";
