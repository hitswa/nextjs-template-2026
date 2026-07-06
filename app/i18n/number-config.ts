/*
 * Number-formatting preferences.
 *
 * Intl.NumberFormat doesn't let you override separators or grouping
 * sizes directly (they're locale data), so custom choices are applied
 * by transforming formatToParts output. Sign/separator placement in
 * RTL is handled by the locale data + bidi algorithm; our transforms
 * work in logical order, so they inherit that behavior.
 */

export type NegativeStyle = "auto" | "parentheses" | "always";
export type DecimalSep = "auto" | "dot" | "comma";
export type GroupSep =
  | "auto"
  | "comma"
  | "dot"
  | "space"
  | "apostrophe"
  | "none";
/** western = 1,234,567 · indian = 12,34,567 (lakh/crore) */
export type GroupingMode = "auto" | "western" | "indian" | "none";
export type CaseFirst = "auto" | "upper" | "lower";

export interface NumberPrefs {
  version: 1;
  negative: NegativeStyle;
  decimalSeparator: DecimalSep;
  groupSeparator: GroupSep;
  grouping: GroupingMode;
  /** collation: "item2" before "item10" */
  numericSort: boolean;
  /** collation: uppercase before lowercase or vice versa */
  caseFirst: CaseFirst;
}

export const NUM_STORAGE_KEY = "wealthos-number-v1";

export const DEFAULT_NUM_PREFS: NumberPrefs = {
  version: 1,
  negative: "auto",
  decimalSeparator: "auto",
  groupSeparator: "auto",
  grouping: "auto",
  numericSort: true,
  caseFirst: "auto",
};

export const NEGATIVE_STYLES: NegativeStyle[] = [
  "auto",
  "parentheses",
  "always",
];
export const DECIMAL_SEPS: DecimalSep[] = ["auto", "dot", "comma"];
export const GROUP_SEPS: GroupSep[] = [
  "auto",
  "comma",
  "dot",
  "space",
  "apostrophe",
  "none",
];
export const GROUPING_MODES: GroupingMode[] = [
  "auto",
  "western",
  "indian",
  "none",
];
export const CASE_FIRSTS: CaseFirst[] = ["auto", "upper", "lower"];

export const DECIMAL_CHARS: Record<Exclude<DecimalSep, "auto">, string> = {
  dot: ".",
  comma: ",",
};

export const GROUP_CHARS: Record<Exclude<GroupSep, "auto">, string> = {
  comma: ",",
  dot: ".",
  space: " ", // no-break space, so groups don't wrap
  apostrophe: "’", // Swiss style: 1’234’567
  none: "",
};

/** Insert group separators into a plain digit run (any script — each
 *  digit is one code unit in all supported numbering systems). */
export function groupDigits(
  digits: string,
  mode: Exclude<GroupingMode, "auto">,
  separator: string,
): string {
  if (mode === "none" || separator === "" || digits.length === 0) {
    return digits;
  }
  const groups: string[] = [];
  let rest = digits;
  // rightmost group is always 3; "indian" continues in 2s (12,34,567)
  const first = mode === "indian" ? 3 : 3;
  const later = mode === "indian" ? 2 : 3;
  groups.unshift(rest.slice(-first));
  rest = rest.slice(0, -first);
  while (rest.length > 0) {
    groups.unshift(rest.slice(-later));
    rest = rest.slice(0, -later);
  }
  return groups.join(separator);
}

export function isNumberPrefs(value: unknown): value is NumberPrefs {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return v.version === 1 && typeof v.grouping === "string";
}
