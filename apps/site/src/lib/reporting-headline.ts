/**
 * Hummingbot's reported numbers, exactly as hummingbot.org shows them today
 * (hummingbot-site docs/index.md, "Many Individuals and Institutions Run
 * Hummingbot"): rounded, from reporting.hummingbot.org.
 *
 * Kept as the live site has them rather than read from the reporting API:
 * the API's totals include volume from dev and testnet connectors, and the
 * live site's figures are the ones the team has signed off on. Update these
 * when the live site's change.
 */
export const REPORTED = {
  volume: "$110B+",
  instances: "132K+",
  /** Connector names that have reported volume (forks and test networks
   *  included), not the exchanges we support: that is EXCHANGE_COUNT. */
  connectors: "408",
  /** What the numbers cover. */
  window: "tracked since Jan 2025",
  /** The reporting dashboard on this site (ported from reporting-v2). */
  source: "/reporting",
} as const;
