"use client";

import { useEffect } from "react";

/*
 * Development-only runtime accessibility checker.
 *
 * Drives axe-core directly against the live DOM: one audit after mount,
 * then re-audits (debounced) whenever the DOM mutates — so developers
 * see every violation, with the offending element, WCAG rule, and fix
 * link, in the browser console as they work. Only logs when the set of
 * violations changes, to avoid console spam.
 *
 * Note: NOT @axe-core/react — that package monkey-patches
 * React.createElement, which throws on read-only ESM namespaces.
 *
 * No-op (and not bundled) in production builds.
 */
export function A11yDevChecker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let running = false;
    let lastReport = "";
    let observer: MutationObserver | undefined;

    import("axe-core")
      .then(({ default: axe }) => {
        if (cancelled) return;
        console.debug("[a11y] axe-core dev checker active");

      const audit = async () => {
        if (running || cancelled) return;
        running = true;
        try {
          // no context argument: axe.run(document) resolves to an empty
          // audit scope in the ESM build — default context is the page
          const { violations } = await axe.run();
          if (cancelled) return;
          const signature = JSON.stringify(
            violations.map((v) => [v.id, v.nodes.length]),
          );
          if (signature === lastReport) return;
          lastReport = signature;
          if (violations.length === 0) return;

          console.groupCollapsed(
            `%c[a11y] ${violations.length} accessibility violation(s)`,
            "color:#d64545;font-weight:bold",
          );
          for (const v of violations) {
            console.error(`[${v.impact}] ${v.id}: ${v.help}\n${v.helpUrl}`);
            for (const node of v.nodes) {
              console.error("  →", node.target.join(" "), node.failureSummary);
            }
          }
          console.groupEnd();
        } catch (err) {
          console.error("[a11y] audit error:", err);
        } finally {
          running = false;
        }
      };

      const schedule = () => {
        clearTimeout(timer);
        timer = setTimeout(audit, 1000);
      };

        schedule();
        observer = new MutationObserver(schedule);
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
        });
      })
      .catch((err) => console.error("[a11y] checker failed to load:", err));

    return () => {
      cancelled = true;
      clearTimeout(timer);
      observer?.disconnect();
    };
  }, []);

  return null;
}
