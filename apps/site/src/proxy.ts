import { NextResponse, type NextRequest } from "next/server";

// Kept in step with hasMarkdown() in lib/agent-markdown.ts (proxy code
// shouldn't import modules that read the filesystem).
const MARKDOWN_PAGES = ["/", "/exchanges", "/solutions", "/reporting", "/blog", "/docs"];
const hasMarkdown = (p: string) =>
  MARKDOWN_PAGES.includes(p) || p.startsWith("/docs/") || p.startsWith("/blog/");

/**
 * Content negotiation for AI agents: a page with a Markdown version serves it
 * when the request prefers `text/markdown` (`Accept: text/markdown`), or at
 * its path + `.md` (`/exchanges.md`, `/index.md` for the home). Everything
 * else passes through untouched.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.endsWith(".md")) {
    const page = pathname === "/index.md" ? "/" : pathname.slice(0, -3);
    if (hasMarkdown(page)) return NextResponse.rewrite(new URL(`/markdown${page === "/" ? "" : page}`, req.url));
    return NextResponse.next();
  }

  if (!hasMarkdown(pathname)) return NextResponse.next();
  const accept = req.headers.get("accept") ?? "";
  const res = accept.includes("text/markdown")
    ? NextResponse.rewrite(new URL(`/markdown${pathname === "/" ? "" : pathname}`, req.url))
    : NextResponse.next();
  res.headers.set("Vary", "Accept");
  return res;
}

export const config = {
  // Pages only: not Next's own files, the API, assets or the Markdown route itself.
  matcher: ["/((?!_next/|api/|markdown/|brand/|blog-assets/|docs-assets/|solutions/|favicon|.*\\.(?:png|jpg|jpeg|webp|svg|ico|txt|json|xml|css|js)$).*)"],
};
