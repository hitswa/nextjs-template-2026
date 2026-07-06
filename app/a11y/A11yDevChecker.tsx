"use client";

import { useEffect } from "react";

/*
 * Development-only runtime accessibility checker.
 *
 * Runs axe-core against the live DOM (via @axe-core/react) and prints
 * every violation to the browser console with the offending element,
 * the WCAG rule, and a fix link — so developers learn about missing
 * ARIA the moment they render it. No-op (and not bundled) in
 * production builds.
 */
export function A11yDevChecker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    Promise.all([
      import("react"),
      import("react-dom"),
      import("@axe-core/react"),
    ]).then(([React, ReactDOM, axe]) => {
      // 1s debounce after render before auditing
      axe.default(React, ReactDOM, 1000);
    });
  }, []);

  return null;
}
