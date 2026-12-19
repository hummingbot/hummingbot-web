"use client";

import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("hb-theme", next);
    } catch {
      // localStorage unavailable (private mode)
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle light and dark mode"
      className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-transparent text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Sun className="size-3.5 [[data-theme=light]_&]:hidden" aria-hidden="true" />
      <Moon className="hidden size-3.5 [[data-theme=light]_&]:block" aria-hidden="true" />
    </button>
  );
}
