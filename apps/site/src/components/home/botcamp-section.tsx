import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { urls } from "@/config/site";

const CALENDAR = [
  { month: "Feb 2027", event: "Cohort 14", note: "Live MM cohort", href: urls.education, active: true },
  { month: "Mar 2027", event: "Hackathon", note: "Ship strategies", href: urls.hackathons, active: false },
  { month: "Apr 2027", event: "Competition", note: "Trading cup", href: urls.hackathons, active: false },
  { month: "Aug 2027", event: "Cohort 15", note: "Season 2", href: urls.education, active: false },
];

export function BotcampSection() {
  return (
    <section id="botcamp" className="w-full scroll-mt-16 bg-background py-14 md:py-18">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
          2027 Roadmap
        </p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl">
          Learn it, or hand it off.
        </h2>

        {/* Connected visual node-and-rail horizontal timeline */}
        <div className="relative mt-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-[21px] hidden h-px bg-border/80 lg:block"
          />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {CALENDAR.map((item) => (
              <a
                key={item.event}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="group relative flex flex-col gap-2 rounded-xl border border-border/70 bg-card/25 p-4 transition-colors hover:border-primary/40"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
                    <span
                      className={
                        item.active
                          ? "live-dot size-2 rounded-full bg-primary"
                          : "size-2 rounded-full border border-primary/60 bg-background"
                      }
                      aria-hidden="true"
                    />
                    {item.month}
                  </span>
                  <ArrowUpRight className="size-3.5 text-muted-foreground/60 group-hover:text-primary" aria-hidden="true" />
                </div>
                <p className="text-base font-bold text-foreground">{item.event}</p>
                <p className="text-xs text-muted-foreground">{item.note}</p>
              </a>
            ))}
          </div>
        </div>

        {/* Punchy 2-column Botcamp / Solutions split */}
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div id="education" className="flex scroll-mt-24 items-center justify-between gap-4 rounded-xl border border-border/70 bg-card/30 p-6">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Education
              </p>
              <h3 className="mt-1 text-lg font-bold text-foreground">Botcamp</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">Live cohorts, courses &amp; hackathons.</p>
            </div>
            <a
              href={urls.education}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-[0_0_24px_hsl(var(--primary)/0.25)] hover:bg-primary/90"
            >
              Explore <ArrowRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>

          <div id="run-for-you" className="flex scroll-mt-24 items-center justify-between gap-4 rounded-xl border border-border/70 bg-card/30 p-6">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Managed
              </p>
              <h3 className="mt-1 text-lg font-bold text-foreground">Solutions</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">Liquidity ops &amp; custom connectors.</p>
            </div>
            <Link
              href={urls.solutions}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-border/80 px-5 text-xs font-medium text-foreground hover:border-primary/40 hover:bg-card/60"
            >
              Solutions <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
