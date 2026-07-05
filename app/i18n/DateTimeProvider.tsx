"use client";

/*
 * DateTimeProvider — owns the user's date/time localization preferences
 * and exposes Intl-based format helpers bound to the active locale.
 *
 * Calendar and numbering system ride on the locale tag as Unicode
 * extensions (hi-u-ca-indian-nu-deva); hour cycle and time zone are
 * DateTimeFormat options. Persistence is gated on `loaded` — never
 * write storage from placeholder state (see ThemeProvider for the
 * remount race this prevents).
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
import {
  DEFAULT_DT_PREFS,
  DT_STORAGE_KEY,
  isDateTimePrefs,
  type DateTimePrefs,
} from "./datetime-config";

interface DateTimeContextValue {
  prefs: DateTimePrefs;
  update: (patch: Partial<DateTimePrefs>) => void;
  reset: () => void;
  /** the IANA zone in effect (prefs.timeZone, or the system's when auto) */
  resolvedTimeZone: string;
  formatDate: (date: Date) => string;
  formatTime: (date: Date) => string;
  formatDateTime: (date: Date) => string;
  /** same instant expressed in another zone — time-zone conversion */
  formatInZone: (date: Date, timeZone: string) => string;
  /** "3 hours ago" / "in 2 days", localized */
  formatRelative: (date: Date, now?: Date) => string;
}

const DateTimeContext = createContext<DateTimeContextValue | null>(null);

function buildLocaleTag(lang: Locale, prefs: DateTimePrefs): string {
  const ext: string[] = [];
  if (prefs.calendar !== "auto") ext.push(`ca-${prefs.calendar}`);
  if (prefs.numberingSystem !== "auto") ext.push(`nu-${prefs.numberingSystem}`);
  return ext.length ? `${lang}-u-${ext.join("-")}` : lang;
}

const RELATIVE_STEPS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
  ["second", 1],
];

export function DateTimeProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const [prefs, setPrefs] = useState<DateTimePrefs>(DEFAULT_DT_PREFS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isDateTimePrefs(parsed)) {
          setPrefs({ ...DEFAULT_DT_PREFS, ...parsed });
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
      localStorage.setItem(DT_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // storage unavailable — prefs still work for the session
    }
  }, [prefs, loaded]);

  const update = useCallback((patch: Partial<DateTimePrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => setPrefs(DEFAULT_DT_PREFS), []);

  const value = useMemo<DateTimeContextValue>(() => {
    const tag = buildLocaleTag(locale, prefs);
    const timeZone = prefs.timeZone === "auto" ? undefined : prefs.timeZone;
    const hourCycle =
      prefs.timeFormat === "12h"
        ? ("h12" as const)
        : prefs.timeFormat === "24h"
          ? ("h23" as const)
          : undefined;

    // Intl.DateTimeFormat construction is comparatively expensive —
    // build each formatter once per prefs/locale change.
    const dateFmt = new Intl.DateTimeFormat(tag, {
      dateStyle: prefs.dateStyle,
      timeZone,
    });
    const timeFmt = new Intl.DateTimeFormat(tag, {
      timeStyle: "short",
      hourCycle,
      timeZone,
    });
    const dateTimeFmt = new Intl.DateTimeFormat(tag, {
      dateStyle: prefs.dateStyle,
      timeStyle: "short",
      hourCycle,
      timeZone,
    });
    const relativeFmt = new Intl.RelativeTimeFormat(tag, { numeric: "auto" });

    return {
      prefs,
      update,
      reset,
      resolvedTimeZone:
        timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
      formatDate: (d) => dateFmt.format(d),
      formatTime: (d) => timeFmt.format(d),
      formatDateTime: (d) => dateTimeFmt.format(d),
      formatInZone: (d, zone) =>
        new Intl.DateTimeFormat(tag, {
          dateStyle: "medium",
          timeStyle: "short",
          hourCycle,
          timeZone: zone,
        }).format(d),
      formatRelative: (d, now = new Date()) => {
        const diff = (d.getTime() - now.getTime()) / 1000;
        for (const [unit, seconds] of RELATIVE_STEPS) {
          if (Math.abs(diff) >= seconds || unit === "second") {
            return relativeFmt.format(Math.round(diff / seconds), unit);
          }
        }
        return relativeFmt.format(0, "second");
      },
    };
  }, [locale, prefs, update, reset]);

  return (
    <DateTimeContext.Provider value={value}>
      {children}
    </DateTimeContext.Provider>
  );
}

export function useDateTime(): DateTimeContextValue {
  const ctx = useContext(DateTimeContext);
  if (!ctx) throw new Error("useDateTime must be used inside <DateTimeProvider>");
  return ctx;
}
