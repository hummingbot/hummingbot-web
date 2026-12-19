import Link from "next/link";
import { ArrowUpRight, Bot, Cpu, GitBranch, Globe, Server, Terminal } from "lucide-react";
import { CopyButton } from "@hummingbot/ui";
import { docsPages, urls } from "@/config/site";

const PIPELINE = [
  { label: "Strategy / Agent", sub: "Python · Condor", Icon: Bot },
  { label: "Hummingbot Engine", sub: "Client · REST API", Icon: Cpu },
  { label: "Gateway", sub: "DEX Middleware", Icon: GitBranch },
  { label: "39+ CEX & DEX", sub: "Spot · Perp · AMM", Icon: Globe },
];

const PARTS = [
  { index: "01", name: "Client", note: "Engine & hbot CLI", href: docsPages.hbotCli, Icon: Terminal },
  { index: "02", name: "API", note: "Multi-bot REST control", href: docsPages.hummingbotApi, Icon: Server },
  { index: "03", name: "Gateway", note: "On-chain DEX routing", href: `${urls.docs}/gateway`, Icon: GitBranch },
  { index: "04", name: "Condor", note: "Claude & Telegram agents", href: docsPages.condor, Icon: Bot },
];

const CONTROLLER_LINES = [
  "class PMMSimpleController(MarketMakingControllerBase):",
  "    def get_executor_config(self, level_id: str, price: Decimal, amount: Decimal):",
  "        return PositionExecutorConfig(",
  "            connector_name=self.config.connector_name,",
  "            trading_pair=self.config.trading_pair,",
  "            entry_price=price, amount=amount,",
  "            side=self.get_trade_type_from_level_id(level_id),",
  "        )",
];

const CONTROLLER_CODE = CONTROLLER_LINES.join("\n");
const CONTROLLER_SOURCE = `${urls.github}/blob/master/controllers/market_making/pmm_simple.py`;

export function WhatIsSection() {
  return (
    <section
      id="what-is-hummingbot"
      className="w-full scroll-mt-16 border-b border-border/60 bg-background py-14 md:py-18"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              Architecture
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl">
              How the stack connects.
            </h2>
          </div>
          <a
            href={CONTROLLER_SOURCE}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground hover:text-primary"
          >
            pmm_simple.py
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Visual Horizontal Node-and-Arrow SVG Pipeline Diagram */}
        <div className="dot-matrix mt-8 rounded-2xl border border-border/70 bg-card/25 p-5 md:p-6">
          <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]">
            {PIPELINE.map(({ label, sub, Icon }, idx) => (
              <div key={label} className="contents">
                <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-background/90 px-4 py-3.5">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground">{label}</p>
                    <p className="truncate font-mono text-[10px] text-muted-foreground">{sub}</p>
                  </div>
                </div>
                {idx < PIPELINE.length - 1 && (
                  <div className="hidden items-center justify-center md:flex" aria-hidden="true">
                    <svg viewBox="0 0 44 16" className="h-4 w-9">
                      <line x1="0" y1="8" x2="36" y2="8" stroke="hsl(var(--border))" strokeWidth="1.5" />
                      <line
                        x1="0"
                        y1="8"
                        x2="36"
                        y2="8"
                        stroke="hsl(var(--primary))"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        className="svg-flow-line"
                      />
                      <path d="M 33 4 L 40 8 L 33 12" fill="none" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 4 compact module links */}
        <div className="mt-5 grid border-y border-border/70 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-border/70">
          {PARTS.map(({ index, name, note, href, Icon }) => (
            <Link
              key={name}
              href={href}
              className="group flex items-center gap-3.5 border-b border-border/60 px-5 py-4 transition-colors last:border-b-0 hover:bg-card/30 sm:odd:border-r lg:border-b-0 lg:odd:border-r-0"
            >
              <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-foreground">
                  <span className="mr-1.5 font-mono text-[11px] font-normal text-muted-foreground">{index}</span>
                  {name}
                </p>
                <p className="truncate text-xs text-muted-foreground">{note}</p>
              </div>
              <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground/50 group-hover:text-primary" aria-hidden="true" />
            </Link>
          ))}
        </div>

        {/* Compact code snippet */}
        <div className="mt-5 overflow-hidden rounded-xl border border-border/70 bg-card/30">
          <div className="flex items-center justify-between border-b border-border/60 px-4 py-2">
            <span className="font-mono text-[11px] text-muted-foreground">V2 Controller · Python</span>
            <CopyButton
              value={CONTROLLER_CODE}
              label="Copy snippet"
              className="h-7 rounded-md border border-border/70 bg-transparent px-2 text-[11px] text-muted-foreground hover:border-primary/40 hover:text-foreground"
            />
          </div>
          <div className="overflow-x-auto px-4 py-3.5 font-mono text-xs leading-relaxed">
            <pre className="m-0">
              <code>
                {CONTROLLER_LINES.map((line, i) => (
                  <div key={i} className="flex gap-4">
                    <span className="w-4 shrink-0 select-none text-right text-muted-foreground/50 tabular-nums">
                      {i + 1}
                    </span>
                    <span className="whitespace-pre text-foreground">{line}</span>
                  </div>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
