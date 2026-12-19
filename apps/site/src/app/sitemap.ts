import type { MetadataRoute } from "next";
import { getAllPostMeta } from "@/lib/blog";
import { getAllDocRoutes } from "@/lib/docs";
import { SITE_URL } from "@/lib/site-content";

const PAGES = ["/", "/exchanges", "/reporting", "/reporting/instance", "/reporting/about", "/solutions", "/about", "/community", "/blog"];

/** Every page, doc and post, for search engines and agents. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((p) => ({ url: `${SITE_URL}${p === "/" ? "" : p}` })),
    ...getAllDocRoutes().map((r) => ({ url: `${SITE_URL}${r}` })),
    ...getAllPostMeta().map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.date })),
  ];
}
