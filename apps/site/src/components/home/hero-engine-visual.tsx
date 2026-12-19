const VENUES = [
  { name: "Binance", kind: "CEX" },
  { name: "Hyperliquid", kind: "PERP" },
  { name: "OKX", kind: "CEX" },
  { name: "Gate.io", kind: "CEX" },
  { name: "Uniswap", kind: "DEX" },
  { name: "Meteora", kind: "CLMM" },
] as const;

export function HeroEngineVisual() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-card/35 backdrop-blur-md">
      {/* Subtle top teal highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent"
      />

      {/* Top status bar */}
      <div className="flex items-center justify-between border-b border-border/60 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em]">
        <span className="inline-flex items-center gap-2 text-foreground">
          <span className="live-dot size-1.5 rounded-full bg-primary" aria-hidden="true" />
          Engine · Active
        </span>
        <span className="text-muted-foreground">
          Spread <strong className="text-primary">0.20%</strong>
        </span>
      </div>

      {/* Live Bid / Ask Depth Curve SVG */}
      <div className="relative px-4 pt-4">
        <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
          <span className="text-bull">Bids · Liquidity</span>
          <span className="text-primary">Bot Quotes</span>
          <span className="text-bear">Asks · Liquidity</span>
        </div>

        <svg
          viewBox="0 0 480 156"
          className="h-auto w-full"
          role="img"
          aria-label="Live market making depth chart showing bid depth, ask depth, and active Hummingbot quotes around mid price"
        >
          <defs>
            <linearGradient id="hb-bid-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-bull)" stopOpacity="0.32" />
              <stop offset="100%" stopColor="var(--color-bull)" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="hb-ask-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-bear)" stopOpacity="0.32" />
              <stop offset="100%" stopColor="var(--color-bear)" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal grid hairlines */}
          <g stroke="hsl(var(--border))" strokeOpacity="0.45" strokeWidth="1">
            <line x1="0" y1="36" x2="480" y2="36" />
            <line x1="0" y1="84" x2="480" y2="84" />
            <line x1="0" y1="132" x2="480" y2="132" />
          </g>

          {/* Mid-price vertical dashed line */}
          <line
            x1="240"
            y1="14"
            x2="240"
            y2="144"
            stroke="hsl(var(--primary))"
            strokeOpacity="0.45"
            strokeDasharray="3 4"
            strokeWidth="1"
          />

          {/* Stepped Bid Depth Curve (left, green/bull) */}
          <path
            d="M 8 144 L 8 34 L 54 34 L 54 52 L 104 52 L 104 72 L 152 72 L 152 96 L 196 96 L 196 116 L 222 116 L 222 144 Z"
            fill="url(#hb-bid-fill)"
          />
          <path
            d="M 8 34 L 54 34 L 54 52 L 104 52 L 104 72 L 152 72 L 152 96 L 196 96 L 196 116 L 222 116 L 222 144"
            fill="none"
            stroke="var(--color-bull)"
            strokeWidth="2"
          />

          {/* Stepped Ask Depth Curve (right, red/bear) */}
          <path
            d="M 258 144 L 258 116 L 284 116 L 284 96 L 328 96 L 328 72 L 376 72 L 376 52 L 426 52 L 426 34 L 472 34 L 472 144 Z"
            fill="url(#hb-ask-fill)"
          />
          <path
            d="M 258 144 L 258 116 L 284 116 L 284 96 L 328 96 L 328 72 L 376 72 L 376 52 L 426 52 L 426 34 L 472 34"
            fill="none"
            stroke="var(--color-bear)"
            strokeWidth="2"
          />

          {/* Bot Bid Quote Marker (teal) */}
          <line x1="210" y1="116" x2="210" y2="144" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeOpacity="0.6" />
          <circle cx="210" cy="116" r="6" fill="hsl(var(--primary))" fillOpacity="0.25" className="svg-quote-ring" />
          <circle cx="210" cy="116" r="3.5" fill="hsl(var(--primary))" />

          {/* Bot Ask Quote Marker (teal) */}
          <line x1="270" y1="116" x2="270" y2="144" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeOpacity="0.6" />
          <circle cx="270" cy="116" r="6" fill="hsl(var(--primary))" fillOpacity="0.25" className="svg-quote-ring" />
          <circle cx="270" cy="116" r="3.5" fill="hsl(var(--primary))" />

          {/* Mid-price label pill */}
          <rect
            x="206"
            y="8"
            width="68"
            height="18"
            rx="9"
            fill="hsl(var(--background))"
            stroke="hsl(var(--primary))"
            strokeOpacity="0.45"
          />
          <text
            x="240"
            y="20"
            textAnchor="middle"
            fill="hsl(var(--primary))"
            fontSize="9"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            MID 1.0000
          </text>
        </svg>
      </div>

      {/* Animated SVG Signal Bus: Hummingbot Core -> 6 Venues */}
      <div className="border-t border-border/60 bg-background/40 px-4 pb-4 pt-3">
        <div className="flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            Hummingbot Core · Your Keys
          </span>
        </div>

        {/* Animated signal lines fanning out */}
        <svg viewBox="0 0 480 42" className="h-9 w-full" aria-hidden="true">
          <g fill="none" stroke="hsl(var(--border))" strokeWidth="1.2">
            <path d="M 240 0 C 240 22, 42 18, 42 42" />
            <path d="M 240 0 C 240 22, 121 18, 121 42" />
            <path d="M 240 0 C 240 20, 200 18, 200 42" />
            <path d="M 240 0 C 240 20, 280 18, 280 42" />
            <path d="M 240 0 C 240 22, 359 18, 359 42" />
            <path d="M 240 0 C 240 22, 438 18, 438 42" />
          </g>
          <g fill="none" stroke="hsl(var(--primary))" strokeWidth="1.6" strokeLinecap="round" className="svg-flow-line">
            <path d="M 240 0 C 240 22, 42 18, 42 42" />
            <path d="M 240 0 C 240 22, 121 18, 121 42" />
            <path d="M 240 0 C 240 20, 200 18, 200 42" />
            <path d="M 240 0 C 240 20, 280 18, 280 42" />
            <path d="M 240 0 C 240 22, 359 18, 359 42" />
            <path d="M 240 0 C 240 22, 438 18, 438 42" />
          </g>
        </svg>

        {/* Connected Venue Nodes */}
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {VENUES.map((v) => (
            <div
              key={v.name}
              className="flex flex-col items-center justify-center rounded-lg border border-border/70 bg-card/50 px-1.5 py-2 text-center"
            >
              <span className="truncate font-mono text-[10px] font-semibold text-foreground">{v.name}</span>
              <span className="mt-0.5 font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
                {v.kind}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
