"use client";

import { connectorDocsUrl } from "@/lib/reporting/exchanges";

const PILL =
  "rounded-full border px-2 py-px text-[9px] font-semibold uppercase tracking-wider";

/** "official" pill for an official connector, in the site's accent. Links to
 *  the connector's hummingbot.org docs page when one exists. Series colors
 *  stay in the charts; the badge doesn't take one. */
export default function OfficialBadge({ name }: { name: string }) {
  const url = connectorDocsUrl(name);
  const tint = "border-primary/25 bg-primary/10 text-primary";

  if (!url) return <span className={`${PILL} ${tint}`}>official</span>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title={`${name} docs`}
      onClick={(e) => e.stopPropagation()}
      className={`${PILL} ${tint} transition-[filter] hover:brightness-125`}
    >
      official ↗
    </a>
  );
}
