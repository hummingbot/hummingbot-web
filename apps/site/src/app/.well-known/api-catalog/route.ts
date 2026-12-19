import { REPORTING_API, SITE_URL, STRATEGY_LIBRARY_API } from "@/lib/site-content";

export const dynamic = "force-static";

/**
 * RFC 9727 API catalog: the public, read-only APIs an agent can use for
 * Hummingbot, as an RFC 9264 linkset.
 */
export function GET() {
  const body = {
    linkset: [
      {
        anchor: `${REPORTING_API}/api`,
        "service-desc": [{ href: `${REPORTING_API}/openapi.json`, type: "application/vnd.oai.openapi+json" }],
        "service-doc": [{ href: `${SITE_URL}/reporting.md`, type: "text/markdown" }],
      },
      {
        anchor: STRATEGY_LIBRARY_API,
        "service-doc": [{ href: `${SITE_URL}/llms.txt`, type: "text/plain" }],
      },
      {
        anchor: `${SITE_URL}/exchanges.json`,
        "service-doc": [{ href: `${SITE_URL}/exchanges.md`, type: "text/markdown" }],
      },
    ],
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: { "Content-Type": 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"' },
  });
}
