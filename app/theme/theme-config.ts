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
  | "shadcn"
  | "contrast";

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

/** Some design systems (e.g. Material 3) use different brand colors per
 *  color scheme. `dark` is optional — omitted means "same as light". */
export interface VariantColors {
  light: BrandColors;
  dark?: BrandColors;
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
  /** text-size multiplier (FONT_SCALE_MIN–FONT_SCALE_MAX; 1 = default) */
  fontScale: number;
  whitelabel: WhitelabelSettings;
}

export const FONT_SCALE_MIN = 0.8;
export const FONT_SCALE_MAX = 1.4;
export const FONT_SCALE_STEP = 0.1;

export function clampFontScale(value: number): number {
  const n = Number.isFinite(value) ? value : 1;
  return Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, Math.round(n * 10) / 10));
}

export const STORAGE_KEY = "wealthos-theme-v1";

export const THEME_STYLES: Record<
  ThemeStyle,
  { label: string; variants: Record<string, VariantColors> }
> = {
  default: {
    label: "WealthOS",
    variants: {
      default: {
        light: { primary: "#1f3864", secondary: "#1e9e6a", tertiary: "#e9a23b" },
      },
      emerald: {
        light: { primary: "#065f46", secondary: "#0d9488", tertiary: "#f59e0b" },
      },
      plum: {
        light: { primary: "#581c87", secondary: "#9333ea", tertiary: "#eab308" },
      },
      ocean: {
        light: { primary: "#0e7490", secondary: "#0ea5e9", tertiary: "#f59e0b" },
      },
      crimson: {
        light: { primary: "#9f1239", secondary: "#e11d48", tertiary: "#f59e0b" },
      },
    },
  },
  bootstrap: {
    /* Bootstrap 5.3 theme colors ($blue/$green/$red/$cyan/$indigo/$orange) */
    label: "Bootstrap",
    variants: {
      default: {
        light: { primary: "#0d6efd", secondary: "#6c757d", tertiary: "#ffc107" },
      },
      success: {
        light: { primary: "#198754", secondary: "#6c757d", tertiary: "#0dcaf0" },
      },
      danger: {
        light: { primary: "#dc3545", secondary: "#6c757d", tertiary: "#ffc107" },
      },
      info: {
        light: { primary: "#0dcaf0", secondary: "#6c757d", tertiary: "#0d6efd" },
      },
      indigo: {
        light: { primary: "#6610f2", secondary: "#6c757d", tertiary: "#d63384" },
      },
      orange: {
        light: { primary: "#fd7e14", secondary: "#6c757d", tertiary: "#20c997" },
      },
    },
  },
  material: {
    /* M3 seed palettes: 40-tone in light, 80-tone in dark */
    label: "Material Design",
    variants: {
      default: {
        light: { primary: "#6750a4", secondary: "#625b71", tertiary: "#7d5260" },
        dark: { primary: "#d0bcff", secondary: "#ccc2dc", tertiary: "#efb8c8" },
      },
      blue: {
        light: { primary: "#0061a4", secondary: "#535f70", tertiary: "#6b5778" },
        dark: { primary: "#9ecaff", secondary: "#bbc7db", tertiary: "#d6bee4" },
      },
      green: {
        light: { primary: "#386a20", secondary: "#55624c", tertiary: "#19686a" },
        dark: { primary: "#9cd67d", secondary: "#bdcbb0", tertiary: "#a0cfd1" },
      },
      red: {
        light: { primary: "#ba1a1a", secondary: "#775652", tertiary: "#715b2e" },
        dark: { primary: "#ffb4ab", secondary: "#e7bdb8", tertiary: "#e0c38c" },
      },
      teal: {
        light: { primary: "#00695c", secondary: "#4db6ac", tertiary: "#ffab40" },
        dark: { primary: "#80cbc4", secondary: "#b2dfdb", tertiary: "#ffd180" },
      },
    },
  },
  fluent: {
    /* Microsoft brand accents: brand-80 in light, brand-100 in dark */
    label: "Fluent Design",
    variants: {
      default: {
        light: { primary: "#0f6cbd", secondary: "#616161", tertiary: "#c239b3" },
        dark: { primary: "#479ef5", secondary: "#adadad", tertiary: "#d59dc8" },
      },
      steel: {
        light: { primary: "#38546d", secondary: "#69797e", tertiary: "#d83b01" },
        dark: { primary: "#7ba7c7", secondary: "#a8b8bd", tertiary: "#f98845" },
      },
      teams: {
        light: { primary: "#6264a7", secondary: "#616161", tertiary: "#13a10e" },
        dark: { primary: "#a6a7dc", secondary: "#adadad", tertiary: "#5ec75a" },
      },
      green: {
        light: { primary: "#107c10", secondary: "#616161", tertiary: "#0f6cbd" },
        dark: { primary: "#54b054", secondary: "#adadad", tertiary: "#479ef5" },
      },
      teal: {
        light: { primary: "#038387", secondary: "#616161", tertiary: "#ca5010" },
        dark: { primary: "#58d3db", secondary: "#adadad", tertiary: "#faa06b" },
      },
    },
  },
  glass: {
    /* Apple system palette: brighter tones in dark, per HIG */
    label: "Glass",
    variants: {
      /* light primary is #0071e3 (Apple's web button blue) instead of
         systemBlue #007aff — the latter fails WCAG AA with white text
         (4.01:1), which is exactly why apple.com uses this shade */
      default: {
        light: { primary: "#0071e3", secondary: "#34c759", tertiary: "#ff9500" },
        dark: { primary: "#0a84ff", secondary: "#30d158", tertiary: "#ff9f0a" },
      },
      aurora: {
        light: { primary: "#7048e8", secondary: "#0ca678", tertiary: "#e64980" },
        dark: { primary: "#9775fa", secondary: "#38d9a9", tertiary: "#f783ac" },
      },
      indigo: {
        light: { primary: "#5856d6", secondary: "#32ade6", tertiary: "#ff9500" },
        dark: { primary: "#5e5ce6", secondary: "#64d2ff", tertiary: "#ff9f0a" },
      },
      sunset: {
        light: { primary: "#ff9500", secondary: "#ff2d55", tertiary: "#af52de" },
        dark: { primary: "#ff9f0a", secondary: "#ff375f", tertiary: "#bf5af2" },
      },
      rose: {
        light: { primary: "#ff2d55", secondary: "#af52de", tertiary: "#ff9500" },
        dark: { primary: "#ff375f", secondary: "#bf5af2", tertiary: "#ff9f0a" },
      },
      graphite: {
        light: { primary: "#8e8e93", secondary: "#007aff", tertiary: "#ff9500" },
        dark: { primary: "#98989d", secondary: "#0a84ff", tertiary: "#ff9f0a" },
      },
    },
  },
  shadcn: {
    /* shadcn/ui theme colors (zinc/slate/stone bases + accent themes) */
    label: "shadcn",
    variants: {
      default: {
        light: { primary: "#18181b", secondary: "#71717a", tertiary: "#a1a1aa" },
        dark: { primary: "#fafafa", secondary: "#a1a1aa", tertiary: "#71717a" },
      },
      slate: {
        light: { primary: "#0f172a", secondary: "#475569", tertiary: "#94a3b8" },
        dark: { primary: "#f8fafc", secondary: "#94a3b8", tertiary: "#64748b" },
      },
      stone: {
        light: { primary: "#1c1917", secondary: "#78716c", tertiary: "#a8a29e" },
        dark: { primary: "#fafaf9", secondary: "#a8a29e", tertiary: "#78716c" },
      },
      blue: {
        light: { primary: "#2563eb", secondary: "#64748b", tertiary: "#94a3b8" },
        dark: { primary: "#3b82f6", secondary: "#94a3b8", tertiary: "#64748b" },
      },
      green: {
        light: { primary: "#16a34a", secondary: "#64748b", tertiary: "#94a3b8" },
        dark: { primary: "#22c55e", secondary: "#94a3b8", tertiary: "#64748b" },
      },
      rose: {
        light: { primary: "#e11d48", secondary: "#64748b", tertiary: "#94a3b8" },
        dark: { primary: "#f43f5e", secondary: "#94a3b8", tertiary: "#64748b" },
      },
      violet: {
        light: { primary: "#7c3aed", secondary: "#64748b", tertiary: "#94a3b8" },
        dark: { primary: "#8b5cf6", secondary: "#94a3b8", tertiary: "#64748b" },
      },
      orange: {
        light: { primary: "#ea580c", secondary: "#64748b", tertiary: "#94a3b8" },
        dark: { primary: "#f97316", secondary: "#94a3b8", tertiary: "#64748b" },
      },
    },
  },
  contrast: {
    /* accessibility: yellow-on-black high contrast; contrastOn() gives
       these primaries black button text automatically */
    label: "High Contrast",
    variants: {
      default: {
        light: { primary: "#ffff00", secondary: "#ffe100", tertiary: "#ffd60a" },
      },
      amber: {
        light: { primary: "#ffc107", secondary: "#ffb300", tertiary: "#ff8f00" },
      },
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
  fontScale: 1,
  whitelabel: {
    brandName: "WealthOS",
    tagline: "Family Wealth Management",
    logos: {},
  },
};

/** Variant colors for the effective scheme, with custom picks on top. */
export function resolveColors(
  settings: ThemeSettings,
  mode: "light" | "dark",
): BrandColors {
  const style = THEME_STYLES[settings.style] ?? THEME_STYLES.default;
  const variant =
    style.variants[settings.variant] ?? Object.values(style.variants)[0];
  const base = mode === "dark" && variant.dark ? variant.dark : variant.light;
  return { ...base, ...settings.customColors };
}

/** WCAG relative luminance (sRGB-linearized) of a hex color; NaN when
 *  unparsable. */
function relativeLuminance(hex: string): number {
  const m = hex.replace("#", "");
  const full = m.length === 3 ? m.split("").map((c) => c + c).join("") : m;
  const int = parseInt(full, 16);
  if (Number.isNaN(int) || full.length !== 6) return NaN;
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return (
    0.2126 * channel((int >> 16) & 255) +
    0.7152 * channel((int >> 8) & 255) +
    0.0722 * channel(int & 255)
  );
}

function contrastRatio(l1: number, l2: number): number {
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

/* candidate text colors, in aesthetic preference order */
const FG_CANDIDATES: Array<[hex: string, luminance: number]> = [
  ["#ffffff", 1],
  ["#171717", relativeLuminance("#171717")],
  ["#000000", 0],
];

/** Text color for a given background: the first candidate that meets
 *  WCAG AA (4.5:1) using real contrast math; if none does, the one
 *  with the highest ratio. The old brightness heuristic mispicked
 *  white on colors like #007aff (4.01:1 — an axe violation). */
export function contrastOn(hex: string): string {
  const bg = relativeLuminance(hex);
  if (Number.isNaN(bg)) return "#ffffff";
  let best = FG_CANDIDATES[0][0];
  let bestRatio = 0;
  for (const [color, lum] of FG_CANDIDATES) {
    const ratio = contrastRatio(bg, lum);
    if (ratio >= 4.5) return color;
    if (ratio > bestRatio) {
      bestRatio = ratio;
      best = color;
    }
  }
  return best;
}

/** The inline CSS variables ThemeProvider stamps on <html>. */
export function cssVarsFor(
  settings: ThemeSettings,
  mode: "light" | "dark",
): Record<string, string> {
  const colors = resolveColors(settings, mode);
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
