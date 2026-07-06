"use client";

/*
 * RegionProvider — regional conventions bound to the chosen country:
 * measurement units, paper size, address/postal layout, telephone
 * formatting with country calling code, and personal name order.
 *
 * "auto" preferences resolve through the region's data. Unit numbers
 * inherit the numbering-system preference (like currency/numbers).
 * Persistence is gated on `loaded` (see ThemeProvider).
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
  DEFAULT_REGION_PREFS,
  REGION_STORAGE_KEY,
  isRegionPrefs,
  regionData,
  type AddressParts,
  type RegionPrefs,
} from "./region-config";

interface NameParts {
  title?: string;
  given: string;
  family: string;
}

interface RegionContextValue {
  prefs: RegionPrefs;
  update: (patch: Partial<RegionPrefs>) => void;
  reset: () => void;
  /** localized country name */
  regionName: (code: string) => string;
  /** resolved values (after "auto") */
  resolved: {
    measurement: "metric" | "imperial";
    paper: "a4" | "letter" | "legal";
    nameOrder: "given-first" | "family-first";
    callingCode: string;
    postalLabel: string;
  };
  formatLength: (meters: number) => string;
  formatWeight: (kg: number) => string;
  formatTemperature: (celsius: number) => string;
  formatAddress: (parts: AddressParts) => string[];
  formatPhone: (nationalDigits: string) => string;
  formatName: (parts: NameParts) => string;
}

const RegionContext = createContext<RegionContextValue | null>(null);

export function RegionProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const { prefs: dtPrefs } = useDateTime();
  const [prefs, setPrefs] = useState<RegionPrefs>(DEFAULT_REGION_PREFS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(REGION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isRegionPrefs(parsed)) {
          setPrefs({ ...DEFAULT_REGION_PREFS, ...parsed });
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
      localStorage.setItem(REGION_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // storage unavailable — prefs still work for the session
    }
  }, [prefs, loaded]);

  const update = useCallback((patch: Partial<RegionPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => setPrefs(DEFAULT_REGION_PREFS), []);

  const value = useMemo<RegionContextValue>(() => {
    const data = regionData(prefs.region);
    const tag =
      dtPrefs.numberingSystem === "auto"
        ? locale
        : `${locale}-u-nu-${dtPrefs.numberingSystem}`;

    const measurement =
      prefs.measurement === "auto" ? data.measurement : prefs.measurement;
    const nameOrder =
      prefs.nameOrder === "auto" ? data.nameOrder : prefs.nameOrder;

    const unit = (value: number, unitName: string) =>
      new Intl.NumberFormat(tag, {
        style: "unit",
        unit: unitName,
        maximumFractionDigits: 1,
      }).format(value);

    let displayNames: Intl.DisplayNames | null = null;
    try {
      displayNames = new Intl.DisplayNames(locale, { type: "region" });
    } catch {
      // very old engines — fall back to raw codes
    }

    return {
      prefs,
      update,
      reset,
      regionName: (code) => {
        try {
          return displayNames?.of(code) ?? code;
        } catch {
          return code;
        }
      },
      resolved: {
        measurement,
        paper: prefs.paper === "auto" ? data.paper : prefs.paper,
        nameOrder,
        callingCode: data.calling,
        postalLabel: data.postalLabel,
      },
      formatLength: (meters) =>
        measurement === "imperial"
          ? meters >= 402 // ~0.25 mi — below that, feet read better
            ? unit(meters / 1609.344, "mile")
            : unit(meters * 3.28084, "foot")
          : meters >= 1000
            ? unit(meters / 1000, "kilometer")
            : unit(meters, "meter"),
      formatWeight: (kg) =>
        measurement === "imperial"
          ? unit(kg * 2.20462, "pound")
          : unit(kg, "kilogram"),
      formatTemperature: (celsius) =>
        measurement === "imperial"
          ? unit((celsius * 9) / 5 + 32, "fahrenheit")
          : unit(celsius, "celsius"),
      formatAddress: (parts) =>
        data.addressLines
          .map((line) =>
            line
              .replaceAll("{street}", parts.street)
              .replaceAll("{city}", parts.city)
              .replaceAll("{state}", parts.state ?? "")
              .replaceAll("{postal}", parts.postal ?? "")
              .replaceAll("{country}", parts.country)
              .replace(/\s{2,}/g, " ")
              .trim(),
          )
          .filter((line) => line.length > 0),
      formatPhone: (nationalDigits) => {
        const digits = nationalDigits.replace(/\D/g, "");
        let out = "";
        let i = 0;
        for (const ch of data.phonePattern) {
          if (i >= digits.length) break;
          out += ch === "X" ? digits[i++] : ch;
        }
        out += digits.slice(i); // overflow digits, unformatted
        return prefs.phoneFormat === "international"
          ? `${data.calling} ${out}`
          : out;
      },
      formatName: ({ title, given, family }) => {
        const ordered =
          nameOrder === "family-first"
            ? `${family} ${given}`
            : `${given} ${family}`;
        return title ? `${title} ${ordered}` : ordered;
      },
    };
  }, [locale, prefs, dtPrefs.numberingSystem, update, reset]);

  return (
    <RegionContext.Provider value={value}>{children}</RegionContext.Provider>
  );
}

export function useRegion(): RegionContextValue {
  const ctx = useContext(RegionContext);
  if (!ctx) throw new Error("useRegion must be used inside <RegionProvider>");
  return ctx;
}
