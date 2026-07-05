/*
 * Date/time localization preferences — formatting is done entirely with
 * the native Intl API: calendar systems, time zones, and hour cycles
 * are Unicode locale extensions / DateTimeFormat options, no library
 * needed.
 */

export type DateStyle = "short" | "medium" | "long" | "full";
export type TimeFormat = "auto" | "12h" | "24h";

export interface DateTimePrefs {
  version: 1;
  /** Intl dateStyle used for dates */
  dateStyle: DateStyle;
  /** auto = locale's convention; else forces h12 / h23 */
  timeFormat: TimeFormat;
  /** "auto" (locale default) or a Unicode calendar key (-u-ca-…) */
  calendar: string;
  /** "auto" (system) or an IANA time-zone id */
  timeZone: string;
  /** "auto" (locale default) or a Unicode numbering system (-u-nu-…) */
  numberingSystem: string;
}

export const DT_STORAGE_KEY = "wealthos-datetime-v1";

export const DEFAULT_DT_PREFS: DateTimePrefs = {
  version: 1,
  dateStyle: "medium",
  timeFormat: "auto",
  calendar: "auto",
  timeZone: "auto",
  numberingSystem: "auto",
};

export const DATE_STYLES: DateStyle[] = ["short", "medium", "long", "full"];
export const TIME_FORMATS: TimeFormat[] = ["auto", "12h", "24h"];

/** Calendar systems with broad Intl support. */
export const CALENDARS: ReadonlyArray<[key: string, label: string]> = [
  ["auto", "Locale default"],
  ["gregory", "Gregorian"],
  ["islamic-umalqura", "Hijri (Umm al-Qura)"],
  ["persian", "Persian (Solar Hijri)"],
  ["hebrew", "Hebrew"],
  ["indian", "Indian (Saka)"],
  ["buddhist", "Buddhist"],
  ["japanese", "Japanese (eras)"],
];

export const NUMBERING_SYSTEMS: ReadonlyArray<[key: string, label: string]> = [
  ["auto", "Locale default"],
  ["latn", "Western (0-9)"],
  ["arab", "Arabic-Indic (٠-٩)"],
  ["arabext", "Extended Arabic (Persian/Urdu)"],
  ["deva", "Devanagari (०-९)"],
  ["beng", "Bengali (০-৯)"],
];

/** IANA zones from the runtime, with a small fallback for old engines.
    Chrome's supportedValuesOf omits plain "UTC", so it's prepended. */
export function availableTimeZones(): string[] {
  try {
    return ["UTC", ...Intl.supportedValuesOf("timeZone")];
  } catch {
    return [
      "UTC",
      "America/New_York",
      "America/Los_Angeles",
      "Europe/London",
      "Europe/Paris",
      "Asia/Dubai",
      "Asia/Kolkata",
      "Asia/Singapore",
      "Asia/Tokyo",
      "Australia/Sydney",
    ];
  }
}

export function isDateTimePrefs(value: unknown): value is DateTimePrefs {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return v.version === 1 && typeof v.timeZone === "string";
}
