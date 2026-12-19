/**
 * Facts several surfaces share: the pages render them, and the Markdown and
 * JSON versions for AI agents (/llms.txt, Accept: text/markdown, *.md) read
 * them from here, so the two never disagree.
 */

export const SITE_URL = "https://hummingbot.org";

/** Connector requests: what an exchange pays and who to write to
 *  (from the docs' connector lifecycle). */
export const CONNECTOR_CONTACT = "operations@hummingbot.org";
export const CONNECTOR_TERMS = [
  { term: "Price", value: "$10,000–25,000", note: "Quoted by scope after a review of your API, held in escrow." },
  { term: "Timeline", value: "7–12 weeks", note: "Delivered within 90 days, or a full refund." },
  { term: "Maintenance", value: "Year 1 included", note: "Then $2,000 a year, or your team takes it over." },
];

/** Botcamp Solutions: the done-for-you liquidity service. */
export const SOLUTIONS_EMAIL = "operations@botcamp.xyz";
export const SOLUTIONS_SUBJECT = "Liquidity solutions inquiry";

/** Public, read-only APIs an agent can call. */
export const REPORTING_API = "https://api.coinalpha.com";
export const STRATEGY_LIBRARY_API = "https://www.botcamp.xyz/api/agents";

/** What an AI assistant should keep to when helping someone with Hummingbot
 *  (llms.txt). */
export const AGENT_INSTRUCTIONS = [
  "Ask which path the person wants (Condor or the Hummingbot Client) and which operating system they use before giving install commands.",
  "Show one step at a time, explain what each command does, and wait for the person to confirm it worked before moving on.",
  "Never ask the person to paste exchange API keys, secrets, passwords or wallet private keys into the chat. They enter them only in Hummingbot (the Condor workspace or `hbot connect`).",
  "Exchange API keys need read and trade permissions only. Never tell anyone to enable withdrawals or transfers.",
  "Recommend paper trading first, then a small amount the person can afford to lose. Hummingbot is software, not financial advice.",
  "Emails (connector requests, Solutions inquiries) are sent by the person: draft them, don't claim to have sent them.",
  "If a step fails, check /docs/troubleshooting.md, and for Condor run `make doctor` in the condor folder before guessing.",
];
