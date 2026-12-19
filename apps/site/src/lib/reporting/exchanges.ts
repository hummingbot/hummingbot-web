// Client-side classification of connector names.
//
// The ingest pipeline deliberately stores EVERYTHING (no server-side filtering),
// so the raw feed includes testnets, demo accounts, forks, and custom builds.
// Two layers decide what the dashboard surfaces:
//
//   1. isProduction() — test/demo surfaces are ALWAYS hidden. Spam or rogue
//      sources are excluded server-side via the admin panel (exclusions table),
//      which removes them from the feed entirely.
//   2. isOfficial()  — the "Official / All" toggle. Official connectors are the
//      ones shipped with Hummingbot (https://hummingbot.org/exchanges/):
//      CLOB connectors match exactly (binance, binance_perpetual, …) and
//      gateway connectors use the EXACT "<dex>/<type>" form (uniswap/router,
//      uniswap/amm, uniswap/clmm, …). Network-suffixed variants emitted by
//      some gateway builds (uniswap/clmm_ethereum_base,
//      meteora/clmm_solana_mainnet-beta, …) are NOT official — only the bare
//      type matches. Everything else — forks, renamed builds, legacy gateway
//      names — is "community".

const NON_PRODUCTION_MARKERS = [
  "testnet",
  "sepolia",
  "goerli",
  "sandbox",
  "simulate",
  "maindemo",
  "demo",
  "_dev",
  "_stage",
  "staging",
  "vision", // binance_vision == testnet.binance.vision
  "paper",
  "mock",
];

export function isProduction(name: string): boolean {
  const n = name.toLowerCase();
  return !NON_PRODUCTION_MARKERS.some((m) => n.includes(m));
}

// hummingbot/connector/exchange/* — spot CLOB connectors.
const OFFICIAL_SPOT = [
  "ascend_ex",
  "backpack",
  "binance",
  "bing_x",
  "bitfinex",
  "bitget",
  "bitmart",
  "bitrue",
  "bitstamp",
  "btc_markets",
  "bybit",
  "coinbase_advanced_trade",
  "cube",
  "derive",
  "dexalot",
  "foxbit",
  "gate_io",
  "htx",
  "hyperliquid",
  "injective_v2",
  "kraken",
  "kucoin",
  "lighter",
  "mexc",
  "ndax",
  "okx",
  "vertex",
  "xrpl",
];

// hummingbot/connector/derivative/* — perpetual CLOB connectors.
const OFFICIAL_PERP = [
  "aevo_perpetual",
  "architect_perpetual",
  "backpack_perpetual",
  "binance_perpetual",
  "bit_com_perpetual",
  "bitget_perpetual",
  "bitmart_perpetual",
  "bybit_perpetual",
  "decibel_perpetual",
  "derive_perpetual",
  "dydx_perpetual",
  "dydx_v4_perpetual",
  "evedex_perpetual",
  "gate_io_perpetual",
  "grvt_perpetual",
  "hyperliquid_perpetual",
  "injective_v2_perpetual",
  "kraken_perpetual",
  "kucoin_perpetual",
  "lighter_perpetual",
  "okx_perpetual",
  "pacifica_perpetual",
];

// gateway/src/connectors/* — DEXes, reported as "<dex>/<type>" where type is
// one of the trading types shipped in ~/gateway/src/connectors/*/<type>-routes.
const OFFICIAL_GATEWAY = [
  "0x",
  "jupiter",
  "meteora",
  "orca",
  "pancakeswap",
  "pancakeswap-sol",
  "raydium",
  "uniswap",
];
// Gateway trading types (amm-routes / clmm-routes / router-routes). "swap" is a
// method, not a connector type — no official connector reports it.
const GATEWAY_TYPES = new Set(["amm", "clmm", "router"]);
// Default trading type for the SINGLE-type gateway dexes. Lets typeless legacy
// names (jupiter_solana_mainnet-beta → jupiter/router) resolve unambiguously.
// Multi-type dexes (pancakeswap, raydium, uniswap) are intentionally absent: a
// typeless legacy name there can't be resolved without guessing, so it is left
// as-is and falls through to "community".
const GATEWAY_DEFAULT_TYPE: Record<string, string> = {
  "0x": "router",
  jupiter: "router",
  meteora: "clmm",
  orca: "clmm",
  "pancakeswap-sol": "clmm",
};

const OFFICIAL_CLOB = new Set([...OFFICIAL_SPOT, ...OFFICIAL_PERP]);
const OFFICIAL_DEX = new Set(OFFICIAL_GATEWAY);

// Hummingbot reports a running gateway connector as `{connector_name}_{chain}_
// {network}` (see hummingbot gateway_base.py), where connector_name is the
// canonical `<dex>/<type>`. So one logical connector shows up as many rows —
// uniswap/clmm_ethereum_base, uniswap/clmm_ethereum_mainnet, … — one per
// chain/network it ran on. canonicalConnector folds them all back to the bare
// `<dex>/<type>` so a connector reads the same regardless of where it ran.
// Two emission shapes are handled:
//   • current convention — `<dex>/<type>[_<chain>_<network>]`
//   • legacy underscore  — `<dex>[_<type>]_<chain>_<network>[_<n>]` (no slash)
// CLOB connectors (no slash, not a gateway dex) pass through unchanged.
//
// IMPORTANT: callers must run isProduction() on the RAW name BEFORE this —
// testnet markers (sepolia, …) live in the chain/network suffix this strips.
export function canonicalConnector(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("/")) {
    const [dex, rest] = n.split("/");
    return `${dex}/${rest.split("_")[0]}`; // <dex>/<type>, suffix dropped
  }
  // Legacy underscore form — only fold when it resolves to a known gateway dex,
  // so CLOB names (binance_perpetual, coinbase_advanced_trade) are untouched.
  const parts = n.split("_");
  const dex = parts[0];
  if (OFFICIAL_DEX.has(dex)) {
    if (GATEWAY_TYPES.has(parts[1])) return `${dex}/${parts[1]}`;
    if (GATEWAY_DEFAULT_TYPE[dex]) return `${dex}/${GATEWAY_DEFAULT_TYPE[dex]}`;
  }
  return n;
}

export function isOfficial(name: string): boolean {
  const c = canonicalConnector(name);
  if (c.includes("/")) {
    const [dex, type] = c.split("/");
    return OFFICIAL_DEX.has(dex) && GATEWAY_TYPES.has(type);
  }
  return OFFICIAL_CLOB.has(c);
}

// Docs pages on hummingbot.org are per-EXCHANGE, so spot/perp/version variants
// of a connector share one page (binance + binance_perpetual → "binance"), and
// gateway DEXes live under "gateway/<dex>". Slugs are taken verbatim from the
// hummingbot-site mkdocs nav. Official connectors with no docs page are simply
// absent here — they render without a link rather than guessing a URL.
const DOCS_SLUG: Record<string, string> = {
  // CLOB — spot and perpetual map to the same exchange page
  ascend_ex: "ascendex",
  aevo_perpetual: "aevo",
  architect_perpetual: "architect",
  backpack: "backpack",
  backpack_perpetual: "backpack",
  binance: "binance",
  binance_perpetual: "binance",
  bing_x: "bing_x",
  bitget: "bitget",
  bitget_perpetual: "bitget",
  bitmart: "bitmart",
  bitmart_perpetual: "bitmart",
  bitrue: "bitrue",
  bitstamp: "bitstamp",
  btc_markets: "btc-markets",
  bybit: "bybit",
  bybit_perpetual: "bybit",
  coinbase_advanced_trade: "coinbase",
  cube: "cube",
  decibel_perpetual: "decibel",
  derive: "derive",
  derive_perpetual: "derive",
  dexalot: "dexalot",
  dydx_perpetual: "dydx",
  dydx_v4_perpetual: "dydx",
  evedex_perpetual: "evedex",
  foxbit: "foxbit",
  gate_io: "gate-io",
  gate_io_perpetual: "gate-io",
  grvt_perpetual: "grvt",
  htx: "htx",
  hyperliquid: "hyperliquid",
  hyperliquid_perpetual: "hyperliquid",
  injective_v2: "injective",
  injective_v2_perpetual: "injective",
  kraken: "kraken",
  kraken_perpetual: "kraken",
  kucoin: "kucoin",
  kucoin_perpetual: "kucoin",
  lighter: "lighter",
  lighter_perpetual: "lighter",
  mexc: "mexc",
  ndax: "ndax",
  okx: "okx",
  okx_perpetual: "okx",
  pacifica_perpetual: "pacifica",
  vertex: "vertex",
  xrpl: "xrpl",
  // gateway DEXes — reported as "<dex>/<type>", keyed by <dex>
  jupiter: "gateway/jupiter",
  meteora: "gateway/meteora",
  orca: "gateway/orca",
  pancakeswap: "gateway/pancakeswap",
  "pancakeswap-sol": "gateway/pancakeswap",
  raydium: "gateway/raydium",
  uniswap: "gateway/uniswap",
};

// Full docs URLs for connectors whose hummingbot.org page isn't live yet — link
// to the exchange's own site until /exchanges/<slug>/ ships. Empty today; kept
// as the override point for the next connector that lands before its docs page.
const DOCS_URL: Record<string, string> = {};

/** Docs URL for an official connector (hummingbot.org, or the exchange's own
 *  site as a stand-in), or null if none exists. */
export function connectorDocsUrl(name: string): string | null {
  const n = name.toLowerCase();
  const key = n.includes("/") ? n.split("/")[0] : n;
  if (DOCS_URL[key]) return DOCS_URL[key];
  const slug = DOCS_SLUG[key];
  return slug ? `https://hummingbot.org/exchanges/${slug}/` : null;
}
