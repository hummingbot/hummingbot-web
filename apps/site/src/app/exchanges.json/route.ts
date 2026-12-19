import { EXCHANGES, exchangeDocsUrl } from "@/lib/exchanges";
import { SITE_URL } from "@/lib/site-content";

export const dynamic = "force-static";

/** The supported exchanges as JSON, for agents and scripts. */
export function GET() {
  const body = {
    source: `${SITE_URL}/exchanges`,
    count: EXCHANGES.length,
    exchanges: EXCHANGES.map((e) => ({
      name: e.name,
      slug: e.slug,
      market_types: e.types,
      docs: exchangeDocsUrl(e).startsWith("/") ? `${SITE_URL}${exchangeDocsUrl(e)}` : exchangeDocsUrl(e),
    })),
    request_a_connector: `${SITE_URL}/exchanges.md#add-your-exchange`,
  };
  return Response.json(body);
}
