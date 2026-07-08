"use client";

import { useEffect } from "react";
import { dirFor, hasLocale } from "./config";

/*
 * Development-only runtime i18n checker (sibling of A11yDevChecker).
 *
 * Three audits, reported to the browser console:
 *
 *  1. Document setup (once): <html lang> is a known locale and
 *     <html dir> matches the catalog's direction for it.
 *  2. Dictionary parity (once): every translated locale is compared
 *     against en.json (the schema) — missing keys, extra keys, and
 *     values left identical to English (possibly untranslated).
 *  3. Leak scan (after mount, re-run debounced on DOM mutations): on a
 *     translated non-English locale, any visible text or common a11y
 *     attribute that exactly matches an English dictionary value is a
 *     hardcoded/untranslated string that bypassed the dictionary.
 *
 * Only logs when the set of findings changes, to avoid console spam.
 * Mark intentionally-English elements (brand names, code) with
 * translate="no" to exempt them and their subtree.
 *
 * No-op (and dead-code-eliminated) in production builds.
 */

/* Dictionaries are server-only via dictionaries.ts, so the checker
   imports the JSON directly. Keep this list in sync with the
   `dictionaries` map in dictionaries.ts. */
const DEV_DICTIONARIES: Record<string, () => Promise<Record<string, unknown>>> = {
  en: () => import("./dictionaries/en.json").then((m) => m.default),
  hi: () => import("./dictionaries/hi.json").then((m) => m.default),
  ar: () => import("./dictionaries/ar.json").then((m) => m.default),
};

/** {"nav":{"ledger":"Ledger"}} → {"nav.ledger":"Ledger"} */
function flatten(
  obj: Record<string, unknown>,
  prefix = "",
  out: Record<string, string> = {},
): Record<string, string> {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") out[path] = value;
    else if (value && typeof value === "object")
      flatten(value as Record<string, unknown>, path, out);
  }
  return out;
}

/** Short readable locator for console output, e.g. "nav > a:nth-child(3)". */
function describe(el: Element): string {
  const parts: string[] = [];
  let node: Element | null = el;
  while (node && node !== document.body && parts.length < 3) {
    let part = node.tagName.toLowerCase();
    if (node.id) {
      parts.unshift(`${part}#${node.id}`);
      break;
    }
    const parent: Element | null = node.parentElement;
    if (parent) {
      const index = Array.prototype.indexOf.call(parent.children, node);
      part += `:nth-child(${index + 1})`;
    }
    parts.unshift(part);
    node = parent;
  }
  return parts.join(" > ");
}

const ATTRS = ["aria-label", "title", "placeholder", "alt"];

export function I18nDevChecker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let lastReport = "";
    let observer: MutationObserver | undefined;

    const lang = document.documentElement.lang || "";

    // ── 1. Document setup ──
    if (!lang || !hasLocale(lang)) {
      console.error(
        `[i18n] <html lang="${lang}"> is not a locale from the catalog`,
      );
    } else {
      const expected = dirFor(lang);
      const actual = document.documentElement.dir || "ltr";
      if (actual !== expected) {
        console.error(
          `[i18n] <html dir="${actual}"> but "${lang}" should be "${expected}"`,
        );
      }
    }

    Promise.all(
      Object.entries(DEV_DICTIONARIES).map(async ([code, load]) => {
        return [code, flatten(await load())] as const;
      }),
    )
      .then((entries) => {
        if (cancelled) return;
        console.debug("[i18n] dev checker active");
        const dicts = Object.fromEntries(entries);
        const en = dicts.en;

        // ── 2. Dictionary parity against the en.json schema ──
        for (const [code, dict] of Object.entries(dicts)) {
          if (code === "en") continue;
          const missing = Object.keys(en).filter((k) => !(k in dict));
          const extra = Object.keys(dict).filter((k) => !(k in en));
          const same = Object.keys(en).filter((k) => dict[k] === en[k]);
          if (missing.length + extra.length + same.length === 0) continue;
          console.groupCollapsed(
            `%c[i18n] dictionary "${code}": ${missing.length} missing, ${extra.length} extra, ${same.length} identical to English`,
            "color:#e9a23b;font-weight:bold",
          );
          for (const k of missing) console.error(`  missing: ${k}`);
          for (const k of extra) console.warn(`  extra (not in en.json): ${k}`);
          for (const k of same)
            console.info(`  same as English (untranslated?): ${k} = "${en[k]}"`);
          console.groupEnd();
        }

        // ── 3. English copy leaking into a translated locale's DOM ──
        // Values that genuinely differ between en and the active locale;
        // seeing one of these English strings on screen means a component
        // hardcoded it instead of using the dictionary.
        const active = dicts[lang];
        if (!active || lang === "en") return;
        const activeValues = new Set(Object.values(active));
        const englishOnly = new Set(
          Object.values(en).filter((v) => !activeValues.has(v)),
        );

        const audit = () => {
          if (cancelled) return;
          const leaks: string[] = [];

          const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
          );
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const text = n.textContent?.trim();
            const el = n.parentElement;
            if (!text || !el) continue;
            if (el.closest("script,style,noscript,[translate='no']")) continue;
            if (englishOnly.has(text)) {
              leaks.push(`"${text}" at ${describe(el)}`);
            }
          }
          for (const el of document.body.querySelectorAll(
            ATTRS.map((a) => `[${a}]`).join(","),
          )) {
            if (el.closest("[translate='no']")) continue;
            for (const attr of ATTRS) {
              const value = el.getAttribute(attr)?.trim();
              if (value && englishOnly.has(value)) {
                leaks.push(`${attr}="${value}" at ${describe(el)}`);
              }
            }
          }

          const signature = leaks.join("|");
          if (signature === lastReport) return;
          lastReport = signature;
          if (leaks.length === 0) return;

          console.groupCollapsed(
            `%c[i18n] ${leaks.length} untranslated English string(s) on a "${lang}" page`,
            "color:#d64545;font-weight:bold",
          );
          for (const leak of leaks) {
            console.error(
              `  → ${leak} (use the dictionary, or translate="no" if intentional)`,
            );
          }
          console.groupEnd();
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
          characterData: true,
        });
      })
      .catch((err) => console.error("[i18n] checker failed to load:", err));

    return () => {
      cancelled = true;
      clearTimeout(timer);
      observer?.disconnect();
    };
  }, []);

  return null;
}
