"use client";

/*
 * Dashboard shell — macro layout only.
 *
 * Grid at the page level (sidebar column + topbar/content/footer rows, then
 * a 12-column grid inside the content area); flex only inside individual
 * regions. All spacing/borders use logical utilities (ps/pe, border-e,
 * text-start…), so the RTL locales (dir="rtl" from the [lang] layout)
 * mirror the whole layout, sidebar included, with no extra code.
 *
 * All copy comes from the server-loaded dictionary via props — this
 * component contains no user-facing string literals.
 *
 * Sidebar states:
 *  - ≥lg: full (17.5rem) or icon rail (4.5rem), toggled by the burger
 *  - <lg: hidden; the burger opens it as an overlay drawer, always with
 *    full items — the rail state is desktop-only but survives the trip
 *    through mobile and reapplies back at ≥lg
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme } from "../../theme/ThemeProvider";
import { ThemeSettingsPanel } from "../../theme/ThemeSettingsPanel";
import { LocaleSwitcher } from "../../i18n/LocaleSwitcher";
import { useDateTime } from "../../i18n/DateTimeProvider";
import { useCurrency } from "../../i18n/CurrencyProvider";
import { DateTimeSettingsPanel } from "../../i18n/DateTimeSettingsPanel";
import { useNow } from "../../i18n/useNow";
import { useModalFocus } from "../../lib/useModalFocus";
import type { Locale } from "../../i18n/config";
import type { Dictionary } from "../../i18n/dictionaries";

const NAV_KEYS = [
  "dashboard",
  "ledger",
  "accounts",
  "goals",
  "investments",
  "family",
  "reports",
  "settings",
] as const;

export function DashboardShell({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // The icon rail is a desktop-only presentation: the mobile drawer always
  // shows full items, while `collapsed` is remembered for the next ≥lg view
  const isRail = collapsed && !mobileOpen;

  const { settings, resolvedMode } = useTheme();
  const { brandName, tagline, logos } = settings.whitelabel;

  // localized footer clock — null until mounted, so the server-rendered
  // HTML never contains an instant that could mismatch on hydration
  const { formatDateTime } = useDateTime();
  const { formatMoney } = useCurrency();
  const now = useNow(60_000);

  // Focus trap + restore for the mobile drawer (no-op on desktop,
  // where mobileOpen never becomes true)
  const drawerRef = useModalFocus<HTMLElement>(mobileOpen);

  // Escape closes the mobile drawer (keyboard parity with the backdrop)
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  // Resizing up to ≥lg dismisses the drawer, so the static sidebar comes
  // back in whatever collapsed/full state the user left it in
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 64rem)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const logo =
    resolvedMode === "dark"
      ? isRail
        ? logos.darkSmall
        : logos.darkLarge
      : isRail
        ? logos.lightSmall
        : logos.lightLarge;

  return (
    <div
      className={`grid h-dvh w-full grid-cols-1 grid-rows-[auto_1fr_auto] overflow-hidden ${
        collapsed ? "lg:grid-cols-[4.5rem_1fr]" : "lg:grid-cols-[17.5rem_1fr]"
      }`}
    >
      {/* Skip link: first tabbable element, visible only when focused */}
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:inset-s-2"
      >
        {dict.a11y.skipToContent}
      </a>

      {/* ───── Sidebar: spans all rows, sits at inline-start.
             On <lg it becomes a fixed overlay drawer when mobileOpen. ───── */}
      <aside
        ref={drawerRef}
        id="app-sidebar"
        tabIndex={-1}
        aria-label={dict.a11y.sidebar}
        className={`row-span-3 min-h-0 flex-col bg-sidebar backdrop-surface text-sidebar-foreground ${
          mobileOpen ? "fixed inset-y-0 inset-s-0 z-50 flex w-70" : "hidden"
        } lg:static lg:z-auto lg:flex lg:w-auto`}
      >
        {/* Branding area — pinned to the top; whitelabel-driven */}
        <div className={`shrink-0 py-8 ${isRail ? "px-0 text-center" : "px-6"}`}>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element -- data-URL logos
            <img
              src={logo}
              alt={brandName}
              className={`mx-auto ${isRail ? "h-8" : "h-10"} w-auto object-contain`}
            />
          ) : (
            <div className="text-2xl font-bold text-sidebar-active">
              {isRail ? brandName.charAt(0) : brandName}
            </div>
          )}
          {!isRail && tagline && (
            <div className="mt-1 text-xs tracking-wide">{tagline}</div>
          )}
        </div>

        {/* Primary navigation — the only scrollable part of the sidebar;
            pb-24 keeps breathing room under the last item when scrolled */}
        <nav
          aria-label={dict.a11y.mainNavigation}
          className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-4 pb-24"
        >
          {NAV_KEYS.map((key, i) => (
            <Link
              key={key}
              href={`/${lang}/dashboard`}
              aria-current={i === 0 ? "page" : undefined}
              title={isRail ? dict.nav[key] : undefined}
              className={`ripple state-layer flex items-center gap-3 rounded-lg py-3 text-sm ${
                isRail ? "justify-center px-0" : "px-4"
              } ${
                i === 0
                  ? "border-s-2 border-secondary bg-white/10 font-semibold text-sidebar-active"
                  : ""
              }`}
            >
              {/* icon placeholder */}
              <span
                aria-hidden="true"
                className="size-5 shrink-0 rounded bg-current opacity-40"
              />
              {!isRail && dict.nav[key]}
            </Link>
          ))}
        </nav>

        {/* Sidebar footer — pinned to the bottom */}
        <div
          aria-hidden="true"
          className={`shrink-0 border-t border-white/10 py-4 ${
            isRail ? "px-3" : "px-6"
          }`}
        >
          <div className="h-10 rounded-lg bg-white/5" />
        </div>
      </aside>

      {/* Backdrop for the mobile drawer — a real button so closing works
          for every input method; Escape is handled globally above */}
      {mobileOpen && (
        <button
          type="button"
          aria-label={dict.topbar.toggleSidebar}
          tabIndex={-1}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ───── Top bar ───── */}
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-border bg-surface backdrop-surface px-4 sm:px-8">
        {/* Burger: collapses to a rail on desktop, opens the drawer on mobile */}
        <button
          type="button"
          aria-label={dict.topbar.toggleSidebar}
          aria-controls="app-sidebar"
          aria-expanded={mobileOpen || !collapsed}
          onClick={() => {
            if (window.matchMedia("(min-width: 64rem)").matches) {
              setCollapsed((c) => !c);
            } else {
              setMobileOpen((o) => !o);
            }
          }}
          className="focus-ring flex size-10 shrink-0 flex-col items-center justify-center gap-1.5 rounded-lg hover:bg-foreground/5"
        >
          <span aria-hidden="true" className="h-0.5 w-5 rounded bg-foreground" />
          <span aria-hidden="true" className="h-0.5 w-5 rounded bg-foreground" />
          <span aria-hidden="true" className="h-0.5 w-5 rounded bg-foreground" />
        </button>

        {/* Search */}
        <input
          type="search"
          aria-label={dict.topbar.searchPlaceholder}
          placeholder={dict.topbar.searchPlaceholder}
          className="focus-ring h-10 max-w-xl flex-1 rounded-full border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted"
        />

        {/* Actions: ms-auto pushes to inline-end in both LTR and RTL.
            On small screens only the language switcher, notification icon
            and user avatar stay visible; the rest reappear at lg. */}
        <div className="ms-auto flex items-center gap-3">
          <button className="ripple state-layer focus-ring hidden h-10 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground lg:block">
            {dict.topbar.syncData}
          </button>
          {/* icon-button placeholders (privacy / members) — desktop only,
              decorative until they gain behavior */}
          <span
            aria-hidden="true"
            className="hidden size-9 rounded-full bg-foreground/10 lg:block"
          />
          <span
            aria-hidden="true"
            className="hidden size-9 rounded-full bg-foreground/10 lg:block"
          />
          <LocaleSwitcher current={lang} label={dict.topbar.language} />
          {/* notification icon — always visible */}
          <button
            type="button"
            aria-label={dict.a11y.notifications}
            className="focus-ring state-layer size-9 rounded-full bg-foreground/10"
          />
          {/* user avatar — always visible */}
          <button
            type="button"
            aria-label={dict.a11y.profile}
            className="focus-ring state-layer size-10 rounded-full bg-foreground/20"
          />
        </div>
      </header>

      {/* ───── Main content: 12-column grid ───── */}
      {/* tabIndex 0: the scroll container must be keyboard-reachable
          (axe: scrollable-region-focusable) — that a11y requirement wins
          over the static-element lint rule; also the skip-link target */}
      <main
        id="main-content"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="min-h-0 overflow-y-auto p-4 sm:p-8 focus:outline-none"
      >
        <div className="grid grid-cols-12 gap-6">
          {/* Net-worth hero band */}
          <section className="col-span-12 flex min-h-44 flex-col justify-center gap-2 rounded-2xl bg-primary p-8 text-primary-foreground">
            {/* full opacity: alpha on text defeats the contrast guarantee
                that contrastOn() provides for primary-foreground */}
            <h1 className="text-xs font-medium uppercase tracking-widest">
              {dict.dashboard.totalNetWorth}
            </h1>
            {/* sample amount — demonstrates locale/currency prefs */}
            <div className="text-4xl font-bold tabular-nums">
              {formatMoney(48250000)}
            </div>
            <div aria-hidden="true" className="h-5 w-48 max-w-full rounded bg-white/10" />
          </section>

          {/* Stat cards */}
          {(
            [
              dict.dashboard.monthlyIncome,
              dict.dashboard.monthlyExpenses,
              dict.dashboard.savingsRate,
            ] as const
          ).map((label) => (
            <section
              key={label}
              className="col-span-12 reveal reveal-border rounded-2xl border border-border bg-surface shadow-surface backdrop-surface p-6 md:col-span-4"
            >
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="size-10 rounded-lg bg-secondary/15" />
                <span className="text-sm font-medium">{label}</span>
              </div>
              <div aria-hidden="true" className="mt-4 h-8 w-32 rounded bg-foreground/10" />
            </section>
          ))}

          {/* Cash-flow chart (2/3) */}
          <section className="col-span-12 reveal reveal-border rounded-2xl border border-border bg-surface shadow-surface backdrop-surface p-6 lg:col-span-8">
            <h2 className="text-lg font-semibold">
              {dict.dashboard.cashFlowTrends}
            </h2>
            <div aria-hidden="true" className="mt-6 h-72 rounded-xl bg-foreground/5" />
          </section>

          {/* Spending breakdown (1/3) */}
          <section className="col-span-12 reveal reveal-border rounded-2xl border border-border bg-surface shadow-surface backdrop-surface p-6 lg:col-span-4">
            <h2 className="text-lg font-semibold">
              {dict.dashboard.spendingBreakdown}
            </h2>
            <div aria-hidden="true" className="mx-auto mt-6 size-48 rounded-full bg-foreground/5" />
            <div aria-hidden="true" className="mt-6 flex flex-col gap-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-5 rounded bg-foreground/5" />
              ))}
            </div>
          </section>

          {/* Activity / review strip */}
          <section className="col-span-12 reveal reveal-border rounded-2xl border border-border bg-surface shadow-surface backdrop-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                {dict.dashboard.recentActivity}
              </h2>
              <span className="text-sm font-medium text-primary">
                {dict.dashboard.viewAllActivity}
              </span>
            </div>
            <div aria-hidden="true" className="mt-6 h-24 rounded-xl bg-foreground/5" />
          </section>
        </div>
      </main>

      {/* ───── Copyright bar: always visible under the main area ───── */}
      <footer className="flex h-10 shrink-0 items-center justify-between border-t border-border bg-surface px-4 text-xs text-muted sm:px-8">
        <span>
          © {new Date().getFullYear()} {brandName}. {dict.footer.rights}
        </span>
        {now && (
          <time
            dateTime={now.toISOString()}
            className="hidden tabular-nums text-muted md:inline"
          >
            {formatDateTime(now)}
          </time>
        )}
        <span className="hidden sm:inline">
          {dict.footer.privacy} · {dict.footer.terms}
        </span>
      </footer>

      <ThemeSettingsPanel />
      <DateTimeSettingsPanel />
    </div>
  );
}
