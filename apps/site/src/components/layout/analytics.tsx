"use client";

import Script from "next/script";
import { useEffect } from "react";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Google Analytics 4, as hummingbot.org uses it, plus one event: a click on
 * any element with `data-cta` sends `cta_click` with the marker and the link,
 * so each visitor path (hero, connector request, Solutions, strategies,
 * guides) can be counted. Renders nothing without NEXT_PUBLIC_GA_ID, so local
 * and preview builds don't report.
 */
export function Analytics({ id }: { id?: string }) {
  useEffect(() => {
    if (!id) return;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-cta]");
      if (!el) return;
      window.gtag?.("event", "cta_click", {
        cta: el.dataset.cta,
        link_url: el.getAttribute("href") ?? undefined,
        page_path: window.location.pathname,
      });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [id]);

  if (!id) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${id}');`}
      </Script>
    </>
  );
}
