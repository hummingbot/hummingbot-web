import {
  AGENT_INSTRUCTIONS,
  CONNECTOR_CONTACT,
  REPORTING_API,
  SITE_URL,
  SOLUTIONS_EMAIL,
  SOLUTIONS_SUBJECT,
  STRATEGY_LIBRARY_API,
} from "@/lib/site-content";

export const dynamic = "force-static";

const link = (label: string, path: string, note: string) =>
  `- [${label}](${/^https?:/.test(path) ? path : `${SITE_URL}${path}`}): ${note}`;

/**
 * /llms.txt (llmstxt.org): what Hummingbot is, and how an AI agent can do on
 * this site what a person does: install, check an exchange, request a
 * connector, hire Solutions, read reported volume, find strategies.
 */
export function GET() {
  const body = [
    "# Hummingbot",
    "> The open source framework for market makers: free software that runs automated trading strategies (bots) on crypto exchanges, from your own computer or server and your own exchange account, so your keys and funds stay with you.",
    "Every page listed here has a Markdown version: request it with `Accept: text/markdown`, or add `.md` to its path (`/index.md` for the home). Supported exchanges are also JSON at /exchanges.json, and the public APIs are listed at /.well-known/api-catalog.",
    "## Instructions for AI assistants",
    AGENT_INSTRUCTIONS.map((t) => `- ${t}`).join("\n"),
    "## Actions",
    [
      link("Install and run a bot", "/index.md", "the two install paths (Hummingbot Client with hbot, or Condor), with exact commands"),
      link("Check an exchange", "/exchanges.json", "every supported exchange with its market types and docs page; Markdown at /exchanges.md"),
      `- Request a connector: email ${CONNECTOR_CONTACT}, subject \`Connector request: <name>\`, with the exchange name, a link to its API docs and any notes. Price, timeline and maintenance terms: ${SITE_URL}/exchanges.md#add-your-exchange`,
      `- Have liquidity run for a token (Botcamp Solutions): email ${SOLUTIONS_EMAIL}, subject \`${SOLUTIONS_SUBJECT}\`, naming the token, venues and needs. Details: ${SITE_URL}/solutions.md`,
      `- Read reported volume: GET ${REPORTING_API}/api/summary (and /api/by-exchange, /api/by-version, /api/connector-stats, /api/instance). OpenAPI: ${REPORTING_API}/openapi.json. Details: ${SITE_URL}/reporting.md`,
      `- Find a strategy or agent: GET ${STRATEGY_LIBRARY_API}?query=<text>&page=1 (Botcamp Strategy Library: public metadata; downloading code needs a Botcamp account)`,
    ].join("\n"),
    "## Docs",
    [
      link("Docs home", "/docs.md", "all documentation"),
      link("Installation", "/docs/installation.md", "choose Condor or the Hummingbot Client"),
      link("Hummingbot Client quickstart", "/docs/installation/hummingbot-client.md", "install with Docker, then run a first bot with hbot"),
      link("Condor quickstart", "/docs/installation/condor.md", "install Condor and the Hummingbot API"),
      link("Hummingbot Client", "/docs/client.md", "the terminal client: commands, configuration, connecting exchanges"),
      link("Strategies", "/docs/strategies.md", "V2 strategies, controllers, scripts and executors"),
      link("Hummingbot API", "/docs/hummingbot-api.md", "the server for managing many bots; what Condor runs on"),
      link("Gateway", "/docs/gateway.md", "trading on decentralized exchanges (DEXs)"),
      link("Troubleshooting", "/docs/troubleshooting.md", "common errors and fixes"),
      link("FAQ", "/docs/faq.md", "frequently asked questions"),
    ].join("\n"),
    "## Optional",
    [
      link("Blog", "/blog.md", "releases, guides and announcements"),
      link("Botcamp", "https://www.botcamp.xyz", "courses, cohorts and hackathons"),
      `- [Condor docs](https://condor.hummingbot.org/llms.txt): in-depth Condor documentation`,
      `- [Source code](https://github.com/hummingbot/hummingbot): Hummingbot on GitHub`,
    ].join("\n"),
  ].join("\n\n");
  return new Response(body + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
