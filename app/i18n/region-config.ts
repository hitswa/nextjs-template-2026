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

/*
 * Complete country list, grouped by continent. Keys are UN M49 area
 * codes so Intl.DisplayNames (type "region") localizes the continent
 * labels too — regionName("002") is "Africa" / "अफ़्रीका" / "أفريقيا".
 */
export const CONTINENTS: ReadonlyArray<{
  /** UN M49 area code (kept as a stable key; note Chrome's
      Intl.DisplayNames does NOT resolve numeric M49 codes, so the
      label is stored explicitly) */
  code: string;
  label: string;
  countries: string[];
}> = [
  {
    code: "142",
    label: "Asia",
    countries: [
      "IN", "PK", "BD", "LK", "NP", "BT", "MV", "AF", "IR", "IQ", "SA",
      "AE", "QA", "KW", "BH", "OM", "YE", "JO", "LB", "SY", "IL", "PS",
      "TR", "GE", "AM", "AZ", "KZ", "UZ", "TM", "KG", "TJ", "CN", "JP",
      "KR", "KP", "MN", "TW", "HK", "MO", "TH", "VN", "LA", "KH", "MM",
      "MY", "SG", "ID", "PH", "BN", "TL",
    ],
  },
  {
    code: "150",
    label: "Europe",
    countries: [
      "GB", "IE", "FR", "DE", "IT", "ES", "PT", "NL", "BE", "LU", "CH",
      "AT", "DK", "SE", "NO", "FI", "IS", "PL", "CZ", "SK", "HU", "RO",
      "BG", "GR", "HR", "SI", "RS", "BA", "ME", "MK", "AL", "XK", "EE",
      "LV", "LT", "BY", "UA", "MD", "RU", "MT", "CY", "MC", "AD", "SM",
      "VA", "LI", "GI", "FO", "JE", "GG", "IM", "AX",
    ],
  },
  {
    code: "002",
    label: "Africa",
    countries: [
      "EG", "LY", "TN", "DZ", "MA", "EH", "SD", "SS", "ET", "ER", "DJ",
      "SO", "KE", "UG", "TZ", "RW", "BI", "CD", "CG", "GA", "GQ", "CM",
      "CF", "TD", "NE", "NG", "BJ", "TG", "GH", "CI", "LR", "SL", "GN",
      "GW", "SN", "GM", "ML", "BF", "MR", "CV", "ST", "AO", "ZM", "MW",
      "MZ", "ZW", "BW", "NA", "ZA", "LS", "SZ", "MG", "MU", "SC", "KM",
      "RE", "YT",
    ],
  },
  {
    code: "003",
    label: "North America",
    countries: [
      "US", "CA", "MX", "GT", "BZ", "SV", "HN", "NI", "CR", "PA", "CU",
      "DO", "HT", "JM", "TT", "BS", "BB", "LC", "GD", "VC", "AG", "DM",
      "KN", "PR", "BM", "KY", "TC", "VG", "VI", "AW", "CW", "SX", "MQ",
      "GP", "GL",
    ],
  },
  {
    code: "005",
    label: "South America",
    countries: [
      "BR", "AR", "CL", "CO", "PE", "VE", "EC", "BO", "PY", "UY", "GY",
      "SR", "GF", "FK",
    ],
  },
  {
    code: "009",
    label: "Oceania",
    countries: [
      "AU", "NZ", "PG", "FJ", "SB", "VU", "NC", "PF", "WS", "TO", "TV",
      "KI", "NR", "PW", "FM", "MH", "CK", "NU", "GU", "MP", "AS",
    ],
  },
];

export const AVAILABLE_REGIONS = CONTINENTS.flatMap((c) => c.countries);

/* Country calling codes (ITU E.164, without +) for the full list;
   countries with a curated REGION_DATA entry use its value instead. */
const CALLING_CODES: Record<string, string> = {
  // Asia
  IN: "91", PK: "92", BD: "880", LK: "94", NP: "977", BT: "975", MV: "960",
  AF: "93", IR: "98", IQ: "964", SA: "966", AE: "971", QA: "974", KW: "965",
  BH: "973", OM: "968", YE: "967", JO: "962", LB: "961", SY: "963",
  IL: "972", PS: "970", TR: "90", GE: "995", AM: "374", AZ: "994", KZ: "7",
  UZ: "998", TM: "993", KG: "996", TJ: "992", CN: "86", JP: "81", KR: "82",
  KP: "850", MN: "976", TW: "886", HK: "852", MO: "853", TH: "66", VN: "84",
  LA: "856", KH: "855", MM: "95", MY: "60", SG: "65", ID: "62", PH: "63",
  BN: "673", TL: "670",
  // Europe
  GB: "44", IE: "353", FR: "33", DE: "49", IT: "39", ES: "34", PT: "351",
  NL: "31", BE: "32", LU: "352", CH: "41", AT: "43", DK: "45", SE: "46",
  NO: "47", FI: "358", IS: "354", PL: "48", CZ: "420", SK: "421", HU: "36",
  RO: "40", BG: "359", GR: "30", HR: "385", SI: "386", RS: "381", BA: "387",
  ME: "382", MK: "389", AL: "355", XK: "383", EE: "372", LV: "371",
  LT: "370", BY: "375", UA: "380", MD: "373", RU: "7", MT: "356",
  CY: "357", MC: "377", AD: "376", SM: "378", VA: "39", LI: "423",
  GI: "350", FO: "298", JE: "44", GG: "44", IM: "44", AX: "358",
  // Africa
  EG: "20", LY: "218", TN: "216", DZ: "213", MA: "212", EH: "212",
  SD: "249", SS: "211", ET: "251", ER: "291", DJ: "253", SO: "252",
  KE: "254", UG: "256", TZ: "255", RW: "250", BI: "257", CD: "243",
  CG: "242", GA: "241", GQ: "240", CM: "237", CF: "236", TD: "235",
  NE: "227", NG: "234", BJ: "229", TG: "228", GH: "233", CI: "225",
  LR: "231", SL: "232", GN: "224", GW: "245", SN: "221", GM: "220",
  ML: "223", BF: "226", MR: "222", CV: "238", ST: "239", AO: "244",
  ZM: "260", MW: "265", MZ: "258", ZW: "263", BW: "267", NA: "264",
  ZA: "27", LS: "266", SZ: "268", MG: "261", MU: "230", SC: "248",
  KM: "269", RE: "262", YT: "262",
  // North America
  US: "1", CA: "1", MX: "52", GT: "502", BZ: "501", SV: "503", HN: "504",
  NI: "505", CR: "506", PA: "507", CU: "53", DO: "1", HT: "509", JM: "1",
  TT: "1", BS: "1", BB: "1", LC: "1", GD: "1", VC: "1", AG: "1", DM: "1",
  KN: "1", PR: "1", BM: "1", KY: "1", TC: "1", VG: "1", VI: "1", AW: "297",
  CW: "599", SX: "1", MQ: "596", GP: "590", GL: "299",
  // South America
  BR: "55", AR: "54", CL: "56", CO: "57", PE: "51", VE: "58", EC: "593",
  BO: "591", PY: "595", UY: "598", GY: "592", SR: "597", GF: "594",
  FK: "500",
  // Oceania
  AU: "61", NZ: "64", PG: "675", FJ: "679", SB: "677", VU: "678",
  NC: "687", PF: "689", WS: "685", TO: "676", TV: "688", KI: "686",
  NR: "674", PW: "680", FM: "691", MH: "692", CK: "682", NU: "683",
  GU: "1", MP: "1", AS: "1",
};

export function regionData(region: string): RegionData {
  const curated = REGION_DATA[region];
  if (curated) return curated;
  const calling = CALLING_CODES[region];
  return calling ? { ...GENERIC, calling: `+${calling}` } : GENERIC;
}

export function isRegionPrefs(value: unknown): value is RegionPrefs {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return v.version === 1 && typeof v.region === "string";
}
