import { docsPages } from "@/config/site";
import { getAllPostMeta, getPostBySlug } from "@/lib/blog";
import { getDocPage } from "@/lib/docs";
import { EXCHANGES, EXCHANGE_COUNT, exchangeDocsUrl } from "@/lib/exchanges";
import { REPORTED } from "@/lib/reporting-headline";
import {
  CONNECTOR_CONTACT,
  CONNECTOR_TERMS,
  REPORTING_API,
  SITE_URL,
  SOLUTIONS_EMAIL,
  SOLUTIONS_SUBJECT,
  STRATEGY_LIBRARY_API,
} from "@/lib/site-content";

/**
 * Markdown versions of the site's pages, for AI agents. Served when a request
 * asks for `Accept: text/markdown`, or at the page's path + `.md`
 * (src/proxy.ts rewrites both to app/markdown). Each one states what the page
 * says and, where the page has an action, exactly how an agent can take it.
 */

const abs = (href: string) => (href.startsWith("/") ? `${SITE_URL}${href}` : href);
const md = (path: string) => `${SITE_URL}${path === "/" ? "/index" : path}.md`;

/** The paths that have a Markdown version (others serve HTML only). */
export function hasMarkdown(path: string): boolean {
  return (
    ["/", "/exchanges", "/solutions", "/reporting", "/blog"].includes(path) ||
    path === "/docs" ||
    path.startsWith("/docs/") ||
    path.startsWith("/blog/")
  );
}

const PAGES: Record<string, () => string> = {
  "/": home,
  "/exchanges": exchanges,
  "/solutions": solutions,
  "/reporting": reporting,
  "/blog": blogIndex,
};

/** The Markdown for a site path, or null when it has none. */
export function pageMarkdown(path: string): string | null {
  if (PAGES[path]) return PAGES[path]();
  if (path === "/docs" || path.startsWith("/docs/")) return doc(path);
  if (path.startsWith("/blog/")) return blogPost(path.slice("/blog/".length));
  return null;
}

function home(): string {
  return `# Hummingbot

> The open source framework for market makers. Deploy a market making bot on your own server and leave it running, across CEX and DEX venues: pure and cross-exchange market making, Avellaneda, grids and LP. Open source, so you keep the keys and see every order.

Source: ${SITE_URL}/ · Index for agents: ${SITE_URL}/llms.txt

## Install

Two ways to run it. Both use the same Hummingbot engine.

**Hummingbot Client** (a bot driven by the \`hbot\` command line, in Docker). Needs Docker, git and make.

\`\`\`bash
git clone https://github.com/hummingbot/hummingbot.git
cd hummingbot
make setup          # asks whether to include Gateway (DEXs); answer n if unsure
# In docker-compose.yml, under the hummingbot service, uncomment:
#   command: tail -f /dev/null
# so the container waits for hbot commands instead of running the interactive client.
make deploy
make link-cli
hbot --version
\`\`\`

Guide: ${abs(docsPages.clientQuickstart)}

**Condor** (Hummingbot API plus a web workspace and Telegram, with AI agents). Needs Docker running.

\`\`\`bash
mkdir hummingbot && cd hummingbot
curl -fsSL ${SITE_URL}/install-condor.sh | bash
cd condor && make run   # the installer does not start Condor
\`\`\`

Guide: ${abs(docsPages.condorQuickstart)}

## Safety

- **Your keys, trade-only.** Keys are stored on your machine, encrypted with your Hummingbot password. Hummingbot never deposits or withdraws, so give it keys that can only read and trade. ${abs(docsPages.connectKeys)}
- **A kill switch.** Set a loss limit, and the bot stops when its performance reaches it. ${abs(docsPages.killSwitch)}
- **Paper trade first.** Run a strategy against live market data with simulated balances before it touches real funds. ${abs(docsPages.paperTrade)}

## In production

${REPORTED.volume} total trade volume, ${REPORTED.instances} Hummingbot instances and ${REPORTED.connectors} connector names reporting volume, ${REPORTED.window}. Live figures: ${md("/reporting")}

## What you can do on this site

- Check whether an exchange is supported: ${md("/exchanges")} (or ${SITE_URL}/exchanges.json)
- Request a connector for an exchange or protocol: ${md("/exchanges")}#add-your-exchange
- Have the team that built Hummingbot run liquidity for a token (Botcamp Solutions): ${md("/solutions")}
- Read live reported volume, or look up one bot's reports: ${md("/reporting")}
- Find a ready-made strategy or agent: ${STRATEGY_LIBRARY_API}?query=&page=1 (Botcamp Strategy Library, metadata only)
- Read the docs: ${md("/docs")}
`;
}

function exchanges(): string {
  const rows = EXCHANGES.map((e) => `| ${e.name} | ${e.types.join(", ")} | ${abs(exchangeDocsUrl(e))} |`).join("\n");
  return `# Exchanges

Hummingbot connects to ${EXCHANGE_COUNT}+ centralized and decentralized exchanges: CLOB spot and perpetual order books, and AMM/CLMM DEXs through Gateway. Each exchange's docs page explains how to create API keys for it.

Source: ${SITE_URL}/exchanges · JSON: ${SITE_URL}/exchanges.json

| Exchange | Market types | Docs |
| --- | --- | --- |
${rows}

## Add your exchange

A connector puts a venue in front of every Hummingbot operator. The Foundation runs the build: the exchange funds it, vetted community developers build it, and the Foundation reviews it and ships it in a release.

${CONNECTOR_TERMS.map((t) => `- **${t.term}:** ${t.value}. ${t.note}`).join("\n")}

### How to request one

Send an email to **${CONNECTOR_CONTACT}** with the subject \`Connector request: <exchange or protocol name>\`, and include:

- the exchange or protocol name (required);
- a link to its API documentation (optional);
- anything else useful: spot or perps, CLOB or AMM, launch date (optional).

The Foundation replies with a call to review the API and a quote. To build it yourself: ${abs(docsPages.buildConnectors)}
`;
}
function solutions(): string {
  return `# Botcamp Solutions

Custom liquidity solutions on any CEX, DEX and chain, from the team that built Hummingbot: they run bespoke Hummingbot strategies for a token, with reporting on depth, spread and volume per venue. For teams that would rather not run bots themselves.

Source: ${SITE_URL}/solutions

- **Global coverage:** every major CEX and DEX, with two-sided liquidity wherever the token trades.
- **Full service:** a boutique approach with liquidity solutions tailored to the token.
- **Trust and security:** open source Hummingbot infrastructure running strategies designed for the client.

## Contact

Send an email to **${SOLUTIONS_EMAIL}** with the subject \`${SOLUTIONS_SUBJECT}\`. Say which token, which venues, and what you need (depth, spread, volume).

To run it yourself instead: ${md("/")}
`;
}

function reporting(): string {
  const api = `${REPORTING_API}/api`;
  return `# Reporting

Every Hummingbot instance reports its filled volume (in USDT) every 15 minutes, per connector, under an anonymous instance ID: no wallets, keys or personal data. The dashboard aggregates it.

Source: ${SITE_URL}/reporting · Instance lookup: ${SITE_URL}/reporting/instance

Headline numbers on hummingbot.org: ${REPORTED.volume} total trade volume, ${REPORTED.instances} instances, ${REPORTED.connectors} connector names, ${REPORTED.window}. The totals include volume from connectors named for development and test networks (dev, testnet, uat); the dashboard's charts show official connectors by default.

## Read the data

Public, read-only JSON, no key needed. OpenAPI description: ${REPORTING_API}/openapi.json

- \`GET ${api}/summary\`: volume for 24 hours, 30 days and all time; active and total instances; connectors reporting in the last 24 hours.
- \`GET ${api}/by-exchange?from=YYYY-MM-DD&to=YYYY-MM-DD\`: daily volume per connector.
- \`GET ${api}/by-version?from=YYYY-MM-DD&to=YYYY-MM-DD\`: daily volume per Hummingbot version.
- \`GET ${api}/connector-stats?hours=24\`: volume and instance count per connector.
- \`GET ${api}/instance?id=<instance id>&from=YYYY-MM-DD\`: one instance's volume by connector and its recent reports.
`;
}

function blogIndex(): string {
  const posts = getAllPostMeta()
    .map((p) => `- ${p.date} · [${p.title}](${md(`/blog/${p.slug}`)}): ${p.description || p.excerpt}`)
    .join("\n");
  return `# Hummingbot blog\n\nSource: ${SITE_URL}/blog\n\n${posts}\n`;
}

function blogPost(slug: string): string | null {
  const post = getPostBySlug(slug);
  if (!post) return null;
  return `# ${post.title}\n\n${post.date} · ${post.author} · ${post.category}\n\nSource: ${SITE_URL}/blog/${post.slug}\n\n${post.body.trim()}\n`;
}

function doc(path: string): string | null {
  const slug = path === "/docs" ? [] : path.slice("/docs/".length).split("/").filter(Boolean);
  const page = getDocPage(slug);
  if (!page) return null;
  return `# ${page.title}\n\nSource: ${SITE_URL}${page.route}\n\n${page.body.trim()}\n`;
}
