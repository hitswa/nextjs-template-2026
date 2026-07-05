/*
 * Currency localization preferences — formatting via Intl.NumberFormat
 * (symbol/code/name display, locale-aware placement, numbering systems).
 */

/** How the currency is rendered next to the amount. */
export type CurrencyDisplay = "symbol" | "narrowSymbol" | "code" | "name";

/** Where the currency goes. "auto" = the locale's own convention
 *  (e.g. "€ 1.234,56" in nl, "1 234,56 €" in fr); start/end force the
 *  inline-start / inline-end side in logical order, so they follow the
 *  page's LTR/RTL direction. */
export type CurrencyPlacement = "auto" | "start" | "end";

export interface CurrencyPrefs {
  version: 1;
  /** ISO 4217 code */
  currency: string;
  display: CurrencyDisplay;
  placement: CurrencyPlacement;
}

export const CUR_STORAGE_KEY = "wealthos-currency-v1";

export const DEFAULT_CUR_PREFS: CurrencyPrefs = {
  version: 1,
  currency: "INR",
  display: "symbol",
  placement: "auto",
};

export const CURRENCY_DISPLAYS: CurrencyDisplay[] = [
  "symbol",
  "narrowSymbol",
  "code",
  "name",
];

export const CURRENCY_PLACEMENTS: CurrencyPlacement[] = [
  "auto",
  "start",
  "end",
];

/** Reference currencies shown in the conversion preview. */
export const CONVERSION_CURRENCIES = ["USD", "EUR", "AED"];

/*
 * SAMPLE exchange rates (units per 1 USD) — static demo data so the
 * conversion feature works offline. Replace with a rates API (and a
 * fetched-at timestamp) before showing real money.
 */
export const SAMPLE_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  INR: 86,
  AED: 3.67,
  SAR: 3.75,
  JPY: 155,
  CNY: 7.2,
  SGD: 1.34,
  AUD: 1.5,
  CAD: 1.36,
  CHF: 0.88,
};

/** ISO codes from the runtime, with a fallback for old engines. */
export function availableCurrencies(): string[] {
  try {
    return Intl.supportedValuesOf("currency");
  } catch {
    return Object.keys(SAMPLE_RATES);
  }
}

export function isCurrencyPrefs(value: unknown): value is CurrencyPrefs {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return v.version === 1 && typeof v.currency === "string";
}
