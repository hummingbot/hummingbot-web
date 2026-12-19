# Parked pages

Folders starting with `_` are private in the App Router: nothing here is
served. These pages are kept to pick up again in the design phase.

- `get-started/` and `get-started.md/` — the step-by-step install guide
  (content in `src/lib/get-started.ts`, components in
  `src/components/get-started/`). Taken off the site on 2026-11-30 to keep
  the site smaller for now; "Get started" points to the docs' installation
  page meanwhile. Its content was fact-checked against the code that day.
  To bring it back, move both folders back to `src/app/`, then point
  `docsPages.installation` and the `/get-started` redirects in
  `next.config.ts` back at it.
