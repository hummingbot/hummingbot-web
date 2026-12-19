import { pageMarkdown } from "@/lib/agent-markdown";

type Ctx = { params: Promise<{ path?: string[] }> };

/**
 * Markdown versions of pages, for AI agents. Not linked directly: src/proxy.ts
 * rewrites `Accept: text/markdown` requests and `<page>.md` URLs here.
 */
export async function GET(_req: Request, { params }: Ctx) {
  const { path = [] } = await params;
  const page = path.length === 0 || (path.length === 1 && path[0] === "index") ? "/" : `/${path.join("/")}`;
  const body = pageMarkdown(page);
  const headers = { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" };
  if (!body) return new Response(`# Not found\n\nNo Markdown version of ${page}. Start at https://hummingbot.org/llms.txt\n`, { status: 404, headers });
  return new Response(body, { headers });
}
