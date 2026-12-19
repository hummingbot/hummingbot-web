"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Lands a link like /exchanges#add-your-exchange on its section. The browser
 * jumps to the hash before fonts, images and client components have settled,
 * so the target moves after the jump and the page ends up partway. This puts
 * the target back at the top (its scroll-margin clears the header) as the page
 * settles, and stops as soon as the reader scrolls or types.
 */
export function HashAnchor() {
  const pathname = usePathname();

  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;

    let stopped = false;
    const align = () => {
      if (stopped) return;
      document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" });
    };
    const stop = () => {
      stopped = true;
    };

    const events = ["wheel", "touchstart", "keydown", "mousedown"] as const;
    events.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }));

    // Re-align whenever the page's height changes while it settles.
    const observer = new ResizeObserver(() => requestAnimationFrame(align));
    observer.observe(document.body);
    requestAnimationFrame(align);
    document.fonts?.ready.then(align);
    const done = window.setTimeout(() => {
      observer.disconnect();
      stop();
    }, 2000);

    return () => {
      stop();
      observer.disconnect();
      window.clearTimeout(done);
      events.forEach((e) => window.removeEventListener(e, stop));
    };
  }, [pathname]);

  return null;
}
