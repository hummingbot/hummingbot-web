import { exchanges } from "@hummingbot/brand";
import { ThemedLogo } from "@/components/ui/themed-logo";

// The sponsoring venues, as on the home.
const VENUES = exchanges;

/**
 * Auto-scrolling strip of the venues Hummingbot trades on, as on Botcamp's
 * Solutions page. The set is doubled so the -50% translate loops seamlessly;
 * it pauses on hover and stands still under reduced motion. The edge fade
 * hides the seam.
 */
export function PartnerMarquee() {
  const doubled = [...VENUES, ...VENUES];
  return (
    <div className="group flex w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <ul className="marquee flex w-max shrink-0 items-center gap-12 pr-12 group-hover:[animation-play-state:paused] sm:gap-16 sm:pr-16">
        {doubled.map((logo, i) => (
          <li key={`${logo.name}-${i}`} aria-hidden={i >= VENUES.length ? "true" : undefined}>
            <ThemedLogo
              dark={logo.dark}
              light={logo.light}
              alt={i < VENUES.length ? logo.name : ""}
              className="h-6 w-auto shrink-0 opacity-70 transition-opacity hover:opacity-100 sm:h-7"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
