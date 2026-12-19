"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@hummingbot/ui";

// The pages reporting.hummingbot.org has in its own header.
const LINKS = [
  { href: "/reporting", label: "Dashboard" },
  { href: "/reporting/instance", label: "Instance" },
  { href: "/reporting/about", label: "About" },
];

/** Reporting's own navigation, under the site header. */
export function ReportingNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Reporting" className="border-b border-border">
      <div className="mx-auto flex h-12 w-full max-w-7xl items-center gap-6 px-4 text-sm md:px-6">
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          Reporting
        </span>
        {LINKS.map((l) => {
          const active = l.href === "/reporting" ? pathname === l.href || pathname.startsWith("/reporting/snapshot") : pathname === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "font-medium transition-colors hover:text-foreground",
                active ? "text-foreground underline decoration-primary decoration-2 underline-offset-[18px]" : "text-muted-foreground",
              )}
            >
              {l.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
