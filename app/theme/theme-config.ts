/*
 * Theme registry — the single source of truth for what users can pick.
 *
 * A theme style contributes structural CSS overrides (globals.css,
 * [data-theme-style=…]) plus the color variants listed here. Variant /
 * custom colors are applied by ThemeProvider as inline CSS variables on
 * <html>, which beat every stylesheet layer.
 */

export type ThemeStyle =
  | "default"
  | "bootstrap"
  | "material"
  | "fluent"
  | "glass"
  | "shadcn";

export type ColorMode = "system" | "light" | "dark";
export type Density = "tight" | "medium" | "loose";
/** "auto" = use the theme style's own radius feel */
export type RadiusScale = "auto" | "none" | "sm" | "md" | "lg" | "full";
/** none = no animations · minimal = fast/half-speed · smooth = standard
 *  · playful = slower with an overshoot (bouncy) easing */
export type MotionPreset = "none" | "minimal" | "smooth" | "playful";

export interface BrandColors {
  primary: string;
  secondary: string;
  tertiary: string;
}

export interface WhitelabelSettings {
  brandName: string;
  tagline?: string;
  /** data-URLs (or hosted URLs). Small = collapsed rail / favicon-ish. */
  logos: {
    lightSmall?: string;
    lightLarge?: string;
    darkSmall?: string;
    darkLarge?: string;
  };
}

export interface ThemeSettings {
  version: 1;
  style: ThemeStyle;
  mode: ColorMode;
  /** key into THEME_STYLES[style].variants */
  variant: string;
  /** user-picked colors; override the variant's, key by key */
  customColors?: Partial<BrandColors>;
  density: Density;
  radius: RadiusScale;
  motion: MotionPreset;
  whitelabel: WhitelabelSettings;
}

export const STORAGE_KEY = "wealthos-theme-v1";

export const THEME_STYLES: Record<
  ThemeStyle,
  { label: string; variants: Record<string, BrandColors> }
> = {
  default: {
    label: "WealthOS",
    variants: {
      default: { primary: "#1f3864", secondary: "#1e9e6a", tertiary: "#e9a23b" },
      emerald: { primary: "#065f46", secondary: "#0d9488", tertiary: "#f59e0b" },
      plum: { primary: "#581c87", secondary: "#9333ea", tertiary: "#eab308" },
    },
  },
  bootstrap: {
    label: "Bootstrap",
    variants: {
      default: { primary: "#0d6efd", secondary: "#6c757d", tertiary: "#ffc107" },
      success: { primary: "#198754", secondary: "#6c757d", tertiary: "#0dcaf0" },
      danger: { primary: "#dc3545", secondary: "#6c757d", tertiary: "#ffc107" },
    },
  },
  material: {
    label: "Material Design",
    variants: {
      default: { primary: "#6750a4", secondary: "#625b71", tertiary: "#7d5260" },
      teal: { primary: "#00695c", secondary: "#4db6ac", tertiary: "#ffab40" },
    },
  },
  fluent: {
    label: "Fluent Design",
    variants: {
      default: { primary: "#0f6cbd", secondary: "#616161", tertiary: "#c239b3" },
      steel: { primary: "#38546d", secondary: "#69797e", tertiary: "#d83b01" },
    },
  },
  glass: {
    label: "Glass",
    variants: {
      default: { primary: "#3b5bdb", secondary: "#12b886", tertiary: "#f08c00" },
      aurora: { primary: "#7048e8", secondary: "#0ca678", tertiary: "#e64980" },
    },
  },
  shadcn: {
    label: "shadcn",
    variants: {
      default: { primary: "#18181b", secondary: "#71717a", tertiary: "#a1a1aa" },
      slate: { primary: "#0f172a", secondary: "#475569", tertiary: "#94a3b8" },
    },
  },
};

export const DEFAULT_SETTINGS: ThemeSettings = {
  version: 1,
  style: "default",
  mode: "system",
  variant: "default",
  density: "medium",
  radius: "auto",
  motion: "smooth",
  whitelabel: {
    brandName: "WealthOS",
    tagline: "Family Wealth Management",
    logos: {},
  },
};

/** Variant colors with the user's custom picks layered on top. */
export function resolveColors(settings: ThemeSettings): BrandColors {
  const style = THEME_STYLES[settings.style] ?? THEME_STYLES.default;
  const variant =
    style.variants[settings.variant] ?? Object.values(style.variants)[0];
  return { ...variant, ...settings.customColors };
}

/** Black or white text, whichever contrasts better with a hex color. */
export function contrastOn(hex: string): string {
  const m = hex.replace("#", "");
  const full = m.length === 3 ? m.split("").map((c) => c + c).join("") : m;
  const int = parseInt(full, 16);
  if (Number.isNaN(int) || full.length !== 6) return "#ffffff";
  const r = (int >> 16) & 255;
  const g = (int >> 8) & 255;
  const b = int & 255;
  // WCAG-ish relative luminance, good enough for fg picking
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 150 ? "#171717" : "#ffffff";
}

/** The inline CSS variables ThemeProvider stamps on <html>. */
export function cssVarsFor(settings: ThemeSettings): Record<string, string> {
  const colors = resolveColors(settings);
  return {
    "--primary": colors.primary,
    "--primary-foreground": contrastOn(colors.primary),
    "--secondary": colors.secondary,
    "--secondary-foreground": contrastOn(colors.secondary),
    "--tertiary": colors.tertiary,
    "--tertiary-foreground": contrastOn(colors.tertiary),
  };
}

/** Shallow sanity check for imported files. */
export function isThemeSettings(value: unknown): value is ThemeSettings {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    v.version === 1 &&
    typeof v.style === "string" &&
    v.style in THEME_STYLES &&
    typeof v.variant === "string" &&
    typeof v.whitelabel === "object" &&
    v.whitelabel !== null
  );
}
