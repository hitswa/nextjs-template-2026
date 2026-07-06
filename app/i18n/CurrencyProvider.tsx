"use client";

/*
 * CurrencyProvider — currency preferences + Intl.NumberFormat helpers.
 *
 * Nested inside DateTimeProvider: amounts inherit its numbering-system
 * preference (so Devanagari/Arabic-Indic digits apply to money too) via
 * the same locale-tag extension. Persistence is gated on `loaded` (see
 * ThemeProvider for the remount race this prevents).
 */

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { usePersistentPrefs } from "../lib/usePersistentPrefs";
import type { Locale } from "./config";
import { useDateTime } from "./DateTimeProvider";
import {
  CUR_STORAGE_KEY,
  DEFAULT_CUR_PREFS,
  SAMPLE_RATES,
  isCurrencyPrefs,
  type CurrencyPrefs,
} from "./currency-config";

interface CurrencyContextValue {
  prefs: CurrencyPrefs;
  update: (patch: Partial<CurrencyPrefs>) => void;
  reset: () => void;
  /** amount in the active (or given) currency, honoring display+placement */
  formatMoney: (amount: number, currency?: string) => string;
  /** convert between currencies using the (sample) rates table;
   *  returns null when a rate is unknown */
  convert: (amount: number, from: string, to: string) => number | null;
  /** localized display name of a currency code (e.g. "Indian Rupee") */
  currencyName: (code: string) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const { prefs: dtPrefs } = useDateTime();
  const { prefs, update, reset } = usePersistentPrefs<CurrencyPrefs>(
    CUR_STORAGE_KEY,
    DEFAULT_CUR_PREFS,
    isCurrencyPrefs,
  );

  const value = useMemo<CurrencyContextValue>(() => {
    // money follows the user's numbering-system pref, like dates do
    const tag =
      dtPrefs.numberingSystem === "auto"
        ? locale
        : `${locale}-u-nu-${dtPrefs.numberingSystem}`;

    const formatterFor = (currency: string) =>
      new Intl.NumberFormat(tag, {
        style: "currency",
        currency,
        currencyDisplay: prefs.display,
      });

    let displayNames: Intl.DisplayNames | null = null;
    try {
      displayNames = new Intl.DisplayNames(locale, { type: "currency" });
    } catch {
      // very old engines — fall back to raw codes
    }

    const formatMoney = (amount: number, currency = prefs.currency) => {
      const nf = formatterFor(currency);
      if (prefs.placement === "auto") return nf.format(amount);

      // explicit placement: pull the currency token out of the parts
      // and reattach it on the requested side (logical order, so it
      // lands at inline-start/-end in both LTR and RTL)
      const parts = nf.formatToParts(amount);
      const symbol = parts
        .filter((p) => p.type === "currency")
        .map((p) => p.value)
        .join("");
      const number = parts
        .filter((p) => p.type !== "currency")
        .map((p) => p.value)
        .join("")
        .trim();
      return prefs.placement === "start"
        ? `${symbol} ${number}`
        : `${number} ${symbol}`;
    };

    return {
      prefs,
      update,
      reset,
      formatMoney,
      convert: (amount, from, to) => {
        const rateFrom = SAMPLE_RATES[from];
        const rateTo = SAMPLE_RATES[to];
        if (!rateFrom || !rateTo) return null;
        return (amount / rateFrom) * rateTo;
      },
      currencyName: (code) => {
        try {
          return displayNames?.of(code) ?? code;
        } catch {
          return code;
        }
      },
    };
  }, [locale, prefs, dtPrefs.numberingSystem, update, reset]);

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside <CurrencyProvider>");
  return ctx;
}
