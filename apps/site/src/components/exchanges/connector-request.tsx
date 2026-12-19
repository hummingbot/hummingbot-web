"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

const field =
  "w-full rounded-md border border-border bg-background px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * Where an exchange writes to the Foundation about a connector. The form only
 * composes an email in the visitor's own mail app (no server endpoint, so
 * nothing here can be used to send mail as us), and the address is shown and
 * copyable for anyone whose mail app doesn't open.
 */
export function ConnectorRequest({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const venue = String(data.get("venue") ?? "").trim();
    const api = String(data.get("api") ?? "").trim();
    const notes = String(data.get("notes") ?? "").trim();
    const subject = `Connector request: ${venue}`;
    const body = [`Exchange or protocol: ${venue}`, api && `API docs: ${api}`, notes && `\n${notes}`]
      .filter(Boolean)
      .join("\n");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard refused: the address is selectable text right there.
    }
  }

  return (
    <div id="request" className="scroll-mt-24 rounded-xl border border-primary/40 bg-background p-6">
      <h3 className="text-xl font-bold tracking-tight">Request a connector</h3>
      <p className="mt-1 text-sm text-muted-foreground">The Foundation replies with a call to review your API and a quote.</p>
      <form onSubmit={submit} className="mt-5 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Exchange or protocol
          <input id="connector-venue" name="venue" required autoComplete="organization" placeholder="e.g. Acme Exchange" className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          <span>
            Link to your API docs <span className="font-normal text-muted-foreground">(optional)</span>
          </span>
          <input id="connector-api" name="api" type="url" placeholder="https://" className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          <span>
            Anything else <span className="font-normal text-muted-foreground">(optional)</span>
          </span>
          <textarea id="connector-notes" name="notes" rows={3} placeholder="Spot or perps, CLOB or AMM, launch date…" className={field} />
        </label>
        <button
          type="submit"
          data-cta="exchange-request"
          className="inline-flex h-12 items-center justify-center rounded-md bg-primary px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Write to the Foundation
        </button>
      </form>
      <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
        Opens your email app, addressed to
        <span className="select-all font-medium text-foreground">{email}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 rounded px-1 font-medium text-foreground hover:underline"
          aria-label={`Copy ${email}`}
        >
          {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </p>
    </div>
  );
}
