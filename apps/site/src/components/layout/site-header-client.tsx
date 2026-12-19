"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { cn } from "@hummingbot/ui";
import { nav, primaryCta, type NavItem } from "@/config/site";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

const isExternal = (href: string) => /^https?:/.test(href);
const externalProps = (href: string) => (isExternal(href) ? { target: "_blank", rel: "noreferrer" } : {});

function matches(pathname: string | null, href: string): boolean {
  if (!pathname || !href.startsWith("/") || href.includes("#")) return false;
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}

function isActive(pathname: string | null, item: NavItem): boolean {
  return matches(pathname, item.href) || (item.children ?? []).some((c) => matches(pathname, c.href));
}

function useDismiss(
  open: boolean,
  setOpen: (v: boolean) => void,
  ref: React.RefObject<HTMLElement | null>,
  trigger: React.RefObject<HTMLButtonElement | null>,
) {
  useEffect(() => {
    if (!open) return;
    const root = ref.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    const onPointer = (e: PointerEvent) => !root?.contains(e.target as Node) && setOpen(false);
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as Node | null;
      if (next && !root?.contains(next)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    root?.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      root?.removeEventListener("focusout", onFocusOut);
    };
  }, [open, setOpen, ref, trigger]);
}

function NavDropdown({ item, active }: { item: NavItem; active: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverOpenedAt = useRef(0);
  const menuId = useId();
  useDismiss(open, setOpen, ref, trigger);

  const enter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    if (!open) hoverOpenedAt.current = Date.now();
    setOpen(true);
  };
  const leave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };
  const toggle = () => {
    if (open && Date.now() - hoverOpenedAt.current < 600) return;
    setOpen(!open);
  };

  return (
    <div ref={ref} className="relative" onPointerEnter={enter} onPointerLeave={leave}>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-current={active ? "true" : undefined}
        onClick={toggle}
        className={cn(
          "inline-flex items-center gap-1 whitespace-nowrap px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
          active && "text-foreground",
        )}
      >
        {item.label}
        <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open && (
        <div id={menuId} className="absolute left-1/2 top-full z-50 w-68 -translate-x-1/2 pt-2.5">
          <ul className="overflow-hidden rounded-xl border border-border bg-popover/95 p-1.5 text-popover-foreground shadow-2xl backdrop-blur-xl">
            {item.children!.map((child) => (
              <li key={child.label}>
                <Link
                  href={child.href}
                  {...externalProps(child.href)}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2 transition-colors hover:bg-muted/70"
                >
                  <span className="block text-sm font-medium text-foreground">{child.label}</span>
                  {child.description && (
                    <span className="mt-0.5 block text-xs text-muted-foreground">{child.description}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function MobileSection({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  return (
    <li>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={listId}
        onClick={() => setExpanded(!expanded)}
        className={cn(
          "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-foreground hover:bg-card",
          active && "text-primary",
        )}
      >
        {item.label}
        <ChevronDown
          className={cn("size-4 text-muted-foreground transition-transform", expanded && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      <ul id={listId} hidden={!expanded} className="mb-2 ml-3 border-l border-border pl-3">
        {item.children!.map((c) => (
          <li key={c.label}>
            <Link
              href={c.href}
              {...externalProps(c.href)}
              onClick={onNavigate}
              className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
            >
              {c.label}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
}

export function SiteHeaderClient({ githubWidget }: { githubWidget?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  useDismiss(open, setOpen, headerRef, menuButton);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-3 focus-visible:z-[60] focus-visible:rounded-md focus-visible:bg-foreground focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-semibold focus-visible:text-background"
      >
        Skip to content
      </a>
      <header
        ref={headerRef}
        className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-15 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
          <Logo />

          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Primary">
            {nav.map((item) =>
              item.children?.length ? (
                <NavDropdown key={item.label} item={item} active={isActive(pathname, item)} />
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  {...externalProps(item.href)}
                  aria-current={isActive(pathname, item) ? "page" : undefined}
                  className={cn(
                    "whitespace-nowrap px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                    isActive(pathname, item) && "text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2">
            {githubWidget && <span className="hidden sm:inline-flex">{githubWidget}</span>}
            <ThemeToggle />
            <Link
              href={primaryCta.href}
              data-cta="header-deploy"
              className="hidden h-8 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-[0_0_20px_hsl(var(--primary)/0.3)] transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
            >
              Deploy Bot
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <button
              ref={menuButton}
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(!open)}
              className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 text-foreground hover:border-primary/40 xl:hidden"
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {open && (
          <nav
            id="mobile-menu"
            className="max-h-[calc(100dvh-3.75rem)] overflow-y-auto overscroll-contain border-t border-border/60 bg-background/95 px-4 py-4 backdrop-blur-xl sm:px-6 xl:hidden"
            aria-label="Mobile"
          >
            <ul className="flex flex-col gap-1">
              {nav.map((item) =>
                item.children?.length ? (
                  <MobileSection
                    key={item.label}
                    item={item}
                    active={isActive(pathname, item)}
                    onNavigate={() => setOpen(false)}
                  />
                ) : (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      {...externalProps(item.href)}
                      onClick={() => setOpen(false)}
                      aria-current={isActive(pathname, item) ? "page" : undefined}
                      className={cn(
                        "block rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-card",
                        isActive(pathname, item) && "text-primary",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                ),
              )}
              <li className="mt-3 border-t border-border pt-3">
                <Link
                  href={primaryCta.href}
                  onClick={() => setOpen(false)}
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  Deploy Bot
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </nav>
        )}
      </header>
    </>
  );
}
