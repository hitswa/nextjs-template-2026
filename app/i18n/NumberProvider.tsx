"use client";

/*
 * NumberProvider — number-formatting preferences + Intl helpers.
 *
 * Nested inside DateTimeProvider: numbers inherit its numbering-system
 * preference (Western/Arabic-Indic/Devanagari digits) via the locale
 * tag, like currency does. Separator/grouping overrides are applied by
 * transforming formatToParts output, since Intl exposes no options for
 * them. Sorting is Intl.Collator. Persistence is gated on `loaded`
 * (see ThemeProvider for the remount race this prevents).
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Locale } from "./config";
import { useDateTime } from "./DateTimeProvider";
import {
  DECIMAL_CHARS,
  DEFAULT_NUM_PREFS,
  GROUP_CHARS,
  NUM_STORAGE_KEY,
  groupDigits,
  isNumberPrefs,
  type NumberPrefs,
} from "./number-config";

interface FormatNumberOptions {
  maximumFractionDigits?: number;
  minimumFractionDigits?: number;
}

interface NumberContextValue {
  prefs: NumberPrefs;
  update: (patch: Partial<NumberPrefs>) => void;
  reset: () => void;
  formatNumber: (n: number, opts?: FormatNumberOptions) => string;
  /** locale-aware comparator honoring the sorting prefs */
  compare: (a: string, b: string) => number;
}

const NumberContext = createContext<NumberContextValue | null>(null);

export function NumberProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const { prefs: dtPrefs } = useDateTime();
  const [prefs, setPrefs] = useState<NumberPrefs>(DEFAULT_NUM_PREFS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(NUM_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isNumberPrefs(parsed)) {
          setPrefs({ ...DEFAULT_NUM_PREFS, ...parsed });
        }
      }
    } catch {
      // corrupt storage — defaults
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(NUM_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // storage unavailable — prefs still work for the session
    }
  }, [prefs, loaded]);

  const update = useCallback((patch: Partial<NumberPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => setPrefs(DEFAULT_NUM_PREFS), []);

  const value = useMemo<NumberContextValue>(() => {
    const tag =
      dtPrefs.numberingSystem === "auto"
        ? locale
        : `${locale}-u-nu-${dtPrefs.numberingSystem}`;

    // the locale's own group separator, as fallback for custom grouping
    const localeGroupChar =
      new Intl.NumberFormat(tag)
        .formatToParts(1_000_000)
        .find((p) => p.type === "group")?.value ?? ",";

    const groupChar =
      prefs.groupSeparator === "auto"
        ? localeGroupChar
        : GROUP_CHARS[prefs.groupSeparator];

    const formatNumber = (
      n: number,
      opts: FormatNumberOptions = { maximumFractionDigits: 2 },
    ) => {
      const customGrouping = prefs.grouping !== "auto";
      const nf = new Intl.NumberFormat(tag, {
        ...opts,
        // custom grouping starts from an ungrouped digit run
        useGrouping: customGrouping ? false : undefined,
        signDisplay:
          prefs.negative === "always"
            ? "always"
            : prefs.negative === "parentheses"
              ? "never"
              : "auto",
      });

      let out = "";
      for (const part of nf.formatToParts(n)) {
        switch (part.type) {
          case "integer":
            out += customGrouping
              ? groupDigits(
                  part.value,
                  prefs.grouping as "western" | "indian" | "none",
                  groupChar,
                )
              : part.value;
            break;
          case "group":
            out += groupChar;
            break;
          case "decimal":
            out +=
              prefs.decimalSeparator === "auto"
                ? part.value
                : DECIMAL_CHARS[prefs.decimalSeparator];
            break;
          default:
            out += part.value;
        }
      }

      return prefs.negative === "parentheses" && n < 0 ? `(${out})` : out;
    };

    const collator = new Intl.Collator(locale, {
      numeric: prefs.numericSort,
      caseFirst: prefs.caseFirst === "auto" ? undefined : prefs.caseFirst,
    });

    return {
      prefs,
      update,
      reset,
      formatNumber,
      compare: collator.compare,
    };
  }, [locale, prefs, dtPrefs.numberingSystem, update, reset]);

  return (
    <NumberContext.Provider value={value}>{children}</NumberContext.Provider>
  );
}

export function useNumber(): NumberContextValue {
  const ctx = useContext(NumberContext);
  if (!ctx) throw new Error("useNumber must be used inside <NumberProvider>");
  return ctx;
}
