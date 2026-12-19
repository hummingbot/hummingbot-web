import type { CSSProperties } from "react"

/**
 * Decorative, theme-aware section backgrounds for /solutions, ported from
 * Botcamp's Solutions page (botcamp-site components/sections/solutions).
 *
 * All motifs are monochrome — drawn with the live `--foreground` token so they
 * read as faint light-on-dark lines in dark mode and dark-on-light in light
 * mode — and every layer is masked so it dissolves toward the edges. This keeps
 * the page minimalist (texture, not noise) while reading as both enterprise
 * (precise geometry) and crypto (generative grain / depth). Purely presentational.
 */

type Layer = { className?: string; style?: CSSProperties }

/** Square dot field — quiet, technical. `fade` controls where it dissolves. */
export function DotField({
  className = "",
  size = 22,
  opacity = 0.07,
  fade = "top",
}: {
  className?: string
  size?: number
  opacity?: number
  fade?: "top" | "center" | "bottom"
}) {
  const mask =
    fade === "center"
      ? "radial-gradient(ellipse 80% 70% at 50% 45%, #000, transparent 75%)"
      : fade === "bottom"
        ? "linear-gradient(to top, #000, transparent 70%)"
        : "linear-gradient(to bottom, #000, transparent 75%)"
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage: `radial-gradient(hsl(var(--foreground) / ${opacity}) 1px, transparent 1.5px)`,
        backgroundSize: `${size}px ${size}px`,
        WebkitMaskImage: mask,
        maskImage: mask,
      }}
    />
  )
}

/** Concentric rings — a radar / signal motif. Anchored at `at`. */
export function Rings({
  className = "",
  at = "50% 50%",
  gap = 60,
  opacity = 0.05,
  width = 1,
}: {
  className?: string
  at?: string
  gap?: number
  opacity?: number
  /** Stroke width of each ring, in px. */
  width?: number
}) {
  const mask = `radial-gradient(circle at ${at}, #000, transparent 72%)`
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage: `repeating-radial-gradient(circle at ${at}, hsl(var(--foreground) / ${opacity}) 0 ${width}px, transparent ${width}px ${gap}px)`,
        WebkitMaskImage: mask,
        maskImage: mask,
      }}
    />
  )
}

/** Fine fractal grain — generative crypto texture. `id` must be unique per use. */
export function Grain({
  id,
  className = "",
  opacity = 0.5,
}: {
  id: string
  className?: string
  opacity?: number
}) {
  const mask = "radial-gradient(ellipse 75% 75% at 50% 45%, #000, transparent 80%)"
  return (
    <svg
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ opacity, WebkitMaskImage: mask, maskImage: mask }}
    >
      <filter id={id}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="1.1"
          numOctaves={2}
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect
        width="100%"
        height="100%"
        filter={`url(#${id})`}
        className="text-foreground"
        fill="currentColor"
        fillOpacity={0.012}
      />
    </svg>
  )
}

/** Soft blurred accent orb. Pass position/size via className. */
export function Glow({ className = "", style }: Layer) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute rounded-full blur-3xl ${className}`}
      style={style}
    />
  )
}
