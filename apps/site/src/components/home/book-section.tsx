import Link from "next/link";
import { ArrowRight, FlaskConical, KeyRound, ShieldAlert } from "lucide-react";
import { docsPages } from "@/config/site";
import { VenueShowcase } from "./venue-showcase";

const SAFETY = [
  {
    title: "Local keys",
    note: "Encrypted locally · trade-only",
    href: docsPages.connectKeys,
    Icon: KeyRound,
  },
  {
    title: "Kill switch",
    note: "Auto-halts on max loss",
    href: docsPages.killSwitch,
    Icon: ShieldAlert,
  },
  {
    title: "Paper trade",
    note: "Simulate on live books first",
    href: docsPages.paperTrade,
    Icon: FlaskConical,
  },
];

export function BookSection() {
  return (
    <section id="your-book" className="w-full scroll-mt-16 border-b border-border/60 bg-background py-14 md:py-18">
      <span id="safety" className="block scroll-mt-16" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <VenueShowcase />

        {/* Crisp visual 3-pillar custody strip */}
        <div className="mt-10 grid border-t border-border/60 pt-8 md:grid-cols-3 md:divide-x md:divide-border/60">
          {SAFETY.map(({ title, note, href, Icon }, idx) => (
            <Link
              key={title}
              href={href}
              className={
                idx === 0
                  ? "group flex items-center gap-4 pb-5 md:pb-0 md:pr-6"
                  : idx === 1
                    ? "group flex items-center gap-4 border-t border-border/60 py-5 md:border-t-0 md:px-6 md:py-0"
                    : "group flex items-center gap-4 border-t border-border/60 pt-5 md:border-t-0 md:pl-6 md:pt-0"
              }
            >
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary transition-colors group-hover:border-primary/50">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-foreground">{title}</p>
                <p className="text-xs text-muted-foreground">{note}</p>
              </div>
              <ArrowRight
                className="size-3.5 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
