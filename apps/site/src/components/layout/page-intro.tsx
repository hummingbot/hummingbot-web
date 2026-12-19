import type { ReactNode } from "react";
import { cn } from "@hummingbot/ui";

/** The one content width every page uses, aligned with the header and footer. */
export const pageContainer = "mx-auto w-full max-w-7xl px-4 md:px-6";

/**
 * A page's title block: the same type, spacing and left edge on every page.
 * `aside` sits to the right on wide screens; it holds the page's main action
 * so it's visible without scrolling.
 */
export function PageIntro({
  title,
  lede,
  children,
  aside,
  className,
}: {
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "grid gap-8 pb-10 pt-12 md:pt-16",
        aside && "lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:items-center lg:gap-16",
        className,
      )}
    >
      <div className="max-w-3xl">
        <h1 className="text-balance text-4xl font-bold leading-[1.05] tracking-[-0.03em] md:text-5xl">{title}</h1>
        {lede && <p className="mt-4 text-pretty text-lg leading-relaxed text-muted-foreground">{lede}</p>}
        {children && <div className="mt-6">{children}</div>}
      </div>
      {aside}
    </header>
  );
}

/**
 * One section of a text page: its title (and a short intro) on the left, the
 * content on the right, separated from the previous section by a rule. Pages
 * built from these read as one ordered column instead of competing boxes.
 */
export function DocSection({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="grid scroll-mt-24 gap-6 border-t border-border py-12 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-4">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        {intro && <p className="mt-3 text-pretty text-base leading-relaxed text-muted-foreground">{intro}</p>}
      </div>
      <div className="min-w-0 lg:col-span-8">{children}</div>
    </section>
  );
}
