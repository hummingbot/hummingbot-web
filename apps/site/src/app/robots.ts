import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-content";

/** Everyone, AI crawlers and agents included, may read the whole site. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/markdown/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
