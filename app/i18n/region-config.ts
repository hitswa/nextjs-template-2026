/*
 * Regional conventions — measurement system, paper size, address &
 * postal format, telephone format + country calling code, and personal
 * name order.
 *
 * There is no Intl API for these (they're CLDR region data), so a
 * curated dataset covers common countries with a generic fallback.
 * Country display names come from Intl.DisplayNames; unit formatting
 * from Intl.NumberFormat's unit style.
 */

export type MeasurementSystem = "auto" | "metric" | "imperial";
export type PaperSize = "auto" | "a4" | "letter" | "legal";
export type NameOrder = "auto" | "given-first" | "family-first";
export type PhoneFormat = "international" | "national";

export interface RegionPrefs {
  version: 1;
  /** ISO 3166-1 alpha-2 country */
  region: string;
  measurement: MeasurementSystem;
  paper: PaperSize;
  nameOrder: NameOrder;
  phoneFormat: PhoneFormat;
}

export const REGION_STORAGE_KEY = "wealthos-region-v1";

export const DEFAULT_REGION_PREFS: RegionPrefs = {
  version: 1,
  region: "IN",
  measurement: "auto",
  paper: "auto",
  nameOrder: "auto",
  phoneFormat: "international",
};

export const MEASUREMENT_SYSTEMS: MeasurementSystem[] = [
  "auto",
  "metric",
  "imperial",
];
export const PAPER_SIZES: PaperSize[] = ["auto", "a4", "letter", "legal"];
export const NAME_ORDERS: NameOrder[] = [
  "auto",
  "given-first",
  "family-first",
];
export const PHONE_FORMATS: PhoneFormat[] = ["international", "national"];

export interface AddressParts {
  street: string;
  city: string;
  state?: string;
  postal?: string;
  country: string;
}

interface RegionData {
  /** country calling code, with + */
  calling: string;
  paper: Exclude<PaperSize, "auto">;
  measurement: Exclude<MeasurementSystem, "auto">;
  /** X = digit; grouping of the national number */
  phonePattern: string;
  /** address lines; tokens: {street} {city} {state} {postal} {country} */
  addressLines: string[];
  /** what the postal code is called there */
  postalLabel: string;
  nameOrder: Exclude<NameOrder, "auto">;
}

const GENERIC: RegionData = {
  calling: "+",
  paper: "a4",
  measurement: "metric",
  phonePattern: "XXX XXX XXXX",
  addressLines: ["{street}", "{city} {postal}", "{country}"],
  postalLabel: "Postal code",
  nameOrder: "given-first",
};

export const REGION_DATA: Record<string, RegionData> = {
  IN: {
    calling: "+91",
    paper: "a4",
    measurement: "metric",
    phonePattern: "XXXXX XXXXX",
    addressLines: ["{street}", "{city} {postal}", "{state}", "{country}"],
    postalLabel: "PIN code",
    nameOrder: "given-first",
  },
  US: {
    calling: "+1",
    paper: "letter",
    measurement: "imperial",
    phonePattern: "(XXX) XXX-XXXX",
    addressLines: ["{street}", "{city}, {state} {postal}", "{country}"],
    postalLabel: "ZIP code",
    nameOrder: "given-first",
  },
  CA: {
    calling: "+1",
    paper: "letter",
    measurement: "metric",
    phonePattern: "(XXX) XXX-XXXX",
    addressLines: ["{street}", "{city} {state} {postal}", "{country}"],
    postalLabel: "Postal code",
    nameOrder: "given-first",
  },
  GB: {
    calling: "+44",
    paper: "a4",
    measurement: "metric",
    phonePattern: "XXXX XXX XXXX",
    addressLines: ["{street}", "{city}", "{postal}", "{country}"],
    postalLabel: "Postcode",
    nameOrder: "given-first",
  },
  DE: {
    calling: "+49",
    paper: "a4",
    measurement: "metric",
    phonePattern: "XXXX XXXXXXX",
    addressLines: ["{street}", "{postal} {city}", "{country}"],
    postalLabel: "PLZ",
    nameOrder: "given-first",
  },
  FR: {
    calling: "+33",
    paper: "a4",
    measurement: "metric",
    phonePattern: "X XX XX XX XX",
    addressLines: ["{street}", "{postal} {city}", "{country}"],
    postalLabel: "Code postal",
    nameOrder: "given-first",
  },
  AE: {
    calling: "+971",
    paper: "a4",
    measurement: "metric",
    phonePattern: "XX XXX XXXX",
    addressLines: ["{street}", "{city}", "{country}"],
    postalLabel: "—",
    nameOrder: "given-first",
  },
  SA: {
    calling: "+966",
    paper: "a4",
    measurement: "metric",
    phonePattern: "XX XXX XXXX",
    addressLines: ["{street}", "{city} {postal}", "{country}"],
    postalLabel: "Postal code",
    nameOrder: "given-first",
  },
  JP: {
    calling: "+81",
    paper: "a4",
    measurement: "metric",
    phonePattern: "XX-XXXX-XXXX",
    addressLines: ["〒{postal}", "{state}{city}", "{street}", "{country}"],
    postalLabel: "郵便番号",
    nameOrder: "family-first",
  },
  CN: {
    calling: "+86",
    paper: "a4",
    measurement: "metric",
    phonePattern: "XXX XXXX XXXX",
    addressLines: ["{country}", "{state}{city}", "{street}", "{postal}"],
    postalLabel: "邮政编码",
    nameOrder: "family-first",
  },
  KR: {
    calling: "+82",
    paper: "a4",
    measurement: "metric",
    phonePattern: "XX-XXXX-XXXX",
    addressLines: ["{country}", "{state} {city}", "{street}", "{postal}"],
    postalLabel: "우편번호",
    nameOrder: "family-first",
  },
  SG: {
    calling: "+65",
    paper: "a4",
    measurement: "metric",
    phonePattern: "XXXX XXXX",
    addressLines: ["{street}", "{city} {postal}", "{country}"],
    postalLabel: "Postal code",
    nameOrder: "given-first",
  },
  AU: {
    calling: "+61",
    paper: "a4",
    measurement: "metric",
    phonePattern: "XXX XXX XXX",
    addressLines: ["{street}", "{city} {state} {postal}", "{country}"],
    postalLabel: "Postcode",
    nameOrder: "given-first",
  },
  BR: {
    calling: "+55",
    paper: "a4",
    measurement: "metric",
    phonePattern: "(XX) XXXXX-XXXX",
    addressLines: ["{street}", "{city} - {state}", "{postal}", "{country}"],
    postalLabel: "CEP",
    nameOrder: "given-first",
  },
  RU: {
    calling: "+7",
    paper: "a4",
    measurement: "metric",
    phonePattern: "XXX XXX-XX-XX",
    addressLines: ["{street}", "{city}", "{state}", "{postal}", "{country}"],
    postalLabel: "Почтовый индекс",
    nameOrder: "given-first",
  },
  ES: {
    calling: "+34",
    paper: "a4",
    measurement: "metric",
    phonePattern: "XXX XX XX XX",
    addressLines: ["{street}", "{postal} {city}", "{country}"],
    postalLabel: "Código postal",
    nameOrder: "given-first",
  },
  IT: {
    calling: "+39",
    paper: "a4",
    measurement: "metric",
    phonePattern: "XXX XXX XXXX",
    addressLines: ["{street}", "{postal} {city} {state}", "{country}"],
    postalLabel: "CAP",
    nameOrder: "given-first",
  },
  NL: {
    calling: "+31",
    paper: "a4",
    measurement: "metric",
    phonePattern: "X XXXX XXXX",
    addressLines: ["{street}", "{postal} {city}", "{country}"],
    postalLabel: "Postcode",
    nameOrder: "given-first",
  },
};

export const AVAILABLE_REGIONS = Object.keys(REGION_DATA);

export function regionData(region: string): RegionData {
  return REGION_DATA[region] ?? GENERIC;
}

export function isRegionPrefs(value: unknown): value is RegionPrefs {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return v.version === 1 && typeof v.region === "string";
}
