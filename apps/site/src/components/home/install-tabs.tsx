"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CopyButton, cn } from "@hummingbot/ui";

export type InstallTab = {
  id: string;
  label: string;
  command: string;
  guide: { label: string; href: string };
};

export function InstallTabs({ tabs }: { tabs: InstallTab[] }) {
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? "");
  const active = tabs.find((t) => t.id === activeId) ?? tabs[0];
  if (!active) return null;

  const lines = active.command.split("\n");

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-5 py-3">
        <div role="tablist" aria-label="Deploy mode" className="inline-flex items-center gap-1">
          {tabs.map((tab) => {
            const selected = tab.id === active.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(tab.id)}
                className={cn(
                  "rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <CopyButton
          value={active.command}
          label="Copy command"
          className="h-7 rounded-md border border-border/70 bg-transparent px-2 text-[11px] text-muted-foreground hover:border-primary/40 hover:text-foreground"
        />
      </div>

      <div className="overflow-x-auto bg-background/60 px-5 py-4 font-mono text-xs leading-relaxed">
        {lines.map((line, i) => (
          <div key={i} className="flex items-start gap-2 whitespace-pre">
            <span className="select-none text-primary" aria-hidden="true">
              $
            </span>
            <code className="text-foreground">{line}</code>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-border/60 px-5 py-2.5 font-mono text-[11px] text-muted-foreground">
        <span>macOS · Linux · Docker</span>
        <Link
          href={active.guide.href}
          className="inline-flex items-center gap-1 text-primary transition-opacity hover:opacity-80"
        >
          {active.guide.label}
          <ArrowUpRight className="size-3" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
