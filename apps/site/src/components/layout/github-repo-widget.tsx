import { Github, Star } from "lucide-react";
import { formatStars } from "@/lib/github";

export function GithubRepoWidget({
  repo,
  href,
  stars,
}: {
  repo: string;
  href: string;
  stars: number | null;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${repo} on GitHub`}
      className="inline-flex h-8 items-center gap-2 rounded-full border border-border/80 bg-card/60 px-3 font-mono text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Github className="size-3.5 shrink-0" aria-hidden="true" />
      {stars != null && (
        <span className="inline-flex items-center gap-1 tabular-nums text-foreground">
          <Star className="size-3 text-primary" aria-hidden="true" />
          {formatStars(stars)}
        </span>
      )}
    </a>
  );
}
