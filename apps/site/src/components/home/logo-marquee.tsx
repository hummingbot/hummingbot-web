import { cn } from "@hummingbot/ui";
import { ThemedLogo } from "@/components/ui/themed-logo";

type LogoItem = { name: string; dark: string; light?: string };

/**
 * One infinite logo track. Each half repeats the logo set twice, so a half is
 * always wider than the viewport and the -50% loop never shows a gap or seam.
 * Pure CSS (no client JS); pauses on hover / keyboard focus.
 */
function Track({
  logos,
  direction,
  duration,
}: {
  logos: LogoItem[];
  direction: "left" | "right";
  duration: string;
}) {
  const half = [...logos, ...logos];
  const sequence = [...half, ...half];
  return (
    <div className="logo-marquee-viewport relative min-w-0 flex-1 overflow-hidden">
      <ul
        className={cn(
          "logo-marquee flex w-max items-center",
          direction === "right" && "logo-marquee-reverse",
        )}
        style={{ animationDuration: duration }}
      >
        {sequence.map((logo, i) => {
          const isClone = i >= logos.length;
          return (
            <li
              key={`${logo.name}-${i}`}
              aria-hidden={isClone ? "true" : undefined}
              data-clone={isClone ? "true" : undefined}
              className="flex h-12 shrink-0 items-center px-7 sm:px-9"
            >
              <ThemedLogo
                dark={logo.dark}
                light={logo.light}
                alt={isClone ? "" : logo.name}
                className="h-7 w-auto max-w-[150px] shrink-0 object-contain opacity-60 transition-opacity duration-300 hover:opacity-100 sm:h-8"
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Row({
  label,
  logos,
  direction,
  duration,
}: {
  label: string;
  logos: LogoItem[];
  direction: "left" | "right";
  duration: string;
}) {
  return (
    <div className="group flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:gap-0">
      <p className="shrink-0 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground sm:w-36 sm:border-r sm:border-border/60">
        {label}
      </p>
      <Track logos={logos} direction={direction} duration={duration} />
    </div>
  );
}

/** Sponsored-by (scrolls left) and backed-by (counter-scrolls right) strips. */
export function LogoMarquee({ sponsors, backers }: { sponsors: LogoItem[]; backers: LogoItem[] }) {
  return (
    <div className="mt-10 divide-y divide-border/60 border-y border-border/60">
      <Row label="Sponsored by" logos={sponsors} direction="left" duration="36s" />
      <Row label="Backed by" logos={backers} direction="right" duration="40s" />
    </div>
  );
}
