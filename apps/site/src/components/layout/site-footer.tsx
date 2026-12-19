import { Github, MessageCircle, Twitter, Youtube } from "lucide-react";
import Link from "next/link";
import { docsPages, footerLinks, urls } from "@/config/site";
import { NewsletterForm } from "@/components/home/newsletter-form";
import { Logo } from "./logo";

const socials = [
  { label: "X", href: urls.x, Icon: Twitter },
  { label: "Discord", href: urls.discord, Icon: MessageCircle },
  { label: "YouTube", href: urls.youtube, Icon: Youtube },
  { label: "GitHub", href: urls.github, Icon: Github },
];

const COLUMNS: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
  {
    title: "Framework",
    links: [
      { label: "Installation", href: docsPages.installation },
      { label: "Documentation", href: urls.docs },
      { label: "Exchanges", href: urls.exchanges },
      { label: "Reporting", href: "/reporting" },
    ],
  },
  {
    title: "Ecosystem",
    links: [
      { label: "Strategy Library", href: urls.strategyLibrary, external: true },
      { label: "Botcamp", href: urls.education, external: true },
      { label: "Hackathons", href: urls.hackathons, external: true },
      { label: "Solutions", href: urls.solutions },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "Foundation", href: "/about" },
      { label: "Community", href: "/community" },
      { label: "Blog", href: urls.blog },
      { label: "llms.txt", href: "/llms.txt" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-14 md:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-5">
            <Logo />
            <p className="max-w-xs text-sm text-muted-foreground">
              Open source market making infrastructure. Self-hosted, Apache 2.0.
            </p>
            <div className="max-w-sm">
              <NewsletterForm />
            </div>
            <div className="flex items-center gap-2">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:pl-12">
            {COLUMNS.map((col) => (
              <div key={col.title} className="flex flex-col gap-3">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  {col.title}
                </p>
                <ul className="flex flex-col gap-2 text-sm">
                  {col.links.map((item) => (
                    <li key={item.label}>
                      {item.external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noreferrer"
                          className="text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link
                          href={item.href}
                          className="text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {item.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {footerLinks.length > 0 && (
          <nav aria-label="More" className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {footerLinks.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                className="text-muted-foreground hover:text-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>
        )}

        <div className="mt-12 flex flex-col justify-between gap-2 border-t border-border/50 pt-6 font-mono text-[11px] text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Hummingbot Foundation · Apache 2.0</p>
          <p>Self-hosted · Trade-only keys · 39+ CEX &amp; DEX</p>
        </div>
      </div>
    </footer>
  );
}
