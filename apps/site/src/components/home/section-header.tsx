import type { ReactNode } from "react";

export function SectionHeader({
  eyebrow,
  title,
  lede,
  action,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
      <div className="lg:col-span-7">
        <div className="mb-4 inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
          <span className="h-px w-4 bg-primary/70" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
        <h2 className="text-balance text-3xl font-bold leading-[1.06] tracking-[-0.035em] text-foreground sm:text-4xl md:text-[2.75rem]">
          {title}
        </h2>
      </div>
      {(lede || action) && (
        <div className="flex flex-col items-start gap-5 lg:col-span-5 lg:items-end lg:text-right">
          {lede && (
            <p className="max-w-lg text-pretty text-base leading-relaxed text-muted-foreground md:text-[17px]">
              {lede}
            </p>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
