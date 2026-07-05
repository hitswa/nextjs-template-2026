import "server-only";
import type { Locale } from "./config";

/*
 * Dictionaries are loaded on the server only — translation files never
 * enter the client bundle; components receive the resolved strings as
 * props. Each locale is a dynamic import, so only the active one loads.
 *
 * Any locale not listed here falls back to English: the page renders
 * with its correct lang/dir (e.g. RTL for Farsi) and English copy until
 * a translation file is added below.
 */
const dictionaries: Record<string, () => Promise<Dictionary>> = {
  en: () => import("./dictionaries/en.json").then((m) => m.default),
  hi: () => import("./dictionaries/hi.json").then((m) => m.default),
  ar: () => import("./dictionaries/ar.json").then((m) => m.default),
};

/** Locales with real translations — these get pre-rendered at build. */
export const translatedLocales = Object.keys(dictionaries);

/** en.json is the schema; all locales must match its shape. */
export type Dictionary = typeof import("./dictionaries/en.json");

export function getDictionary(locale: Locale): Promise<Dictionary> {
  return (dictionaries[locale] ?? dictionaries.en)();
}
