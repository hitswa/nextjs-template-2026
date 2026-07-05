/*
 * Locale registry — safe to import anywhere (proxy, server, client).
 *
 * Every language in app/static/Language.json is a selectable locale.
 * Locales without their own dictionary fall back to English strings
 * (see dictionaries.ts) while keeping their correct lang attribute and
 * writing direction — so /fa/... renders RTL even before Farsi copy
 * exists.
 */

import languages from "../static/Language.json";

interface LanguageEntry {
  code: string;
  label: string;
  /** native-script name */
  name: string;
  direction: string;
}

/** Full catalog — drives the locale routes and the language switcher. */
export const languageCatalog = languages as LanguageEntry[];

/** Every catalog code is a valid URL locale (/en, /hi, /fa, …). */
export const locales: readonly string[] = languageCatalog.map((e) => e.code);

export type Locale = string;

export const defaultLocale = "en";

const byCode = new Map(languageCatalog.map((entry) => [entry.code, entry]));

/** Native-script name for a locale code (falls back to the code). */
export function localeName(locale: Locale): string {
  return byCode.get(locale)?.name ?? locale;
}

/** Writing direction — stamped on <html dir>; the layout mirrors itself.
 *  The catalog may use the 4-value vocabulary (ltr/rtl/ltro/rtlo);
 *  "o" variants mean bidi OVERRIDE (Unicode RLO/LRO), which must never
 *  be applied to page layout — it would force embedded Latin/numbers
 *  to render reversed. For <html dir> they normalize to their base
 *  direction. */
export function dirFor(locale: Locale): "ltr" | "rtl" {
  return byCode.get(locale)?.direction.startsWith("rtl") ? "rtl" : "ltr";
}

export function hasLocale(value: string): boolean {
  return byCode.has(value);
}
