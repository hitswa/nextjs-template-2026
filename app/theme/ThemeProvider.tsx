"use client";

/*
 * ThemeProvider — owns the user's theme settings.
 *
 * Applies them to <html> as data-attributes (style/mode/density/radius)
 * and inline CSS variables (brand colors), persists them to localStorage,
 * and exposes export (download JSON) / import (upload JSON).
 *
 * A tiny inline script in layout.tsx re-applies the persisted attributes
 * before first paint so there is no flash of the default theme.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_SETTINGS,
  STORAGE_KEY,
  cssVarsFor,
  isThemeSettings,
  type ThemeSettings,
  type ThemeStyle,
} from "./theme-config";

/*
 * Per-style stylesheets, loaded on demand the first time a style is
 * activated (the bundler splits each into its own CSS chunk). Styles
 * without an entry are fully defined by globals.css.
 */
const STYLE_SHEETS: Partial<Record<ThemeStyle, () => Promise<unknown>>> = {
  material: () => import("./styles/material.css"),
  fluent: () => import("./styles/fluent.css"),
  glass: () => import("./styles/glass.css"),
  bootstrap: () => import("./styles/bootstrap.css"),
  shadcn: () => import("./styles/shadcn.css"),
  contrast: () => import("./styles/contrast.css"),
};

interface ThemeContextValue {
  settings: ThemeSettings;
  /** Merge a partial update into the settings (persisted automatically). */
  update: (patch: Partial<ThemeSettings>) => void;
  /** Reset everything to defaults. */
  reset: () => void;
  /** "light" | "dark" after resolving mode="system" against the OS. */
  resolvedMode: "light" | "dark";
  /** Download the current settings as a JSON file. */
  exportTheme: () => void;
  /** Load settings from an uploaded JSON file. Throws on invalid files. */
  importTheme: (file: File) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyToDocument(settings: ThemeSettings, mode: "light" | "dark") {
  const el = document.documentElement;

  el.dataset.themeStyle = settings.style;
  el.dataset.density = settings.density;
  el.dataset.motion = settings.motion;

  if (settings.radius === "auto") delete el.dataset.radius;
  else el.dataset.radius = settings.radius;

  if (settings.mode === "system") delete el.dataset.theme;
  else el.dataset.theme = settings.mode;

  el.style.setProperty("--font-scale", String(settings.fontScale ?? 1));

  const vars = cssVarsFor(settings, mode);
  for (const [name, value] of Object.entries(vars)) {
    el.style.setProperty(name, value);
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>(DEFAULT_SETTINGS);
  // Until the load effect has run, `settings` is just the placeholder
  // defaults — nothing may be applied or persisted from it, or a
  // remount (e.g. locale switch remounting the [lang] layout) would
  // overwrite the user's stored theme with defaults.
  const [loaded, setLoaded] = useState(false);
  const [resolvedMode, setResolvedMode] = useState<"light" | "dark">("light");

  // Load persisted settings once on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // merge over defaults: settings saved before a field existed
        // (e.g. `motion`) would otherwise stamp data-motion="undefined"
        // and silently break that subsystem
        if (isThemeSettings(parsed)) {
          setSettings({ ...DEFAULT_SETTINGS, ...parsed });
        }
      }
    } catch {
      // corrupt storage — fall back to defaults
    }
    setLoaded(true);
  }, []);

  // Load the active style's stylesheet on demand (no-op once cached).
  useEffect(() => {
    if (!loaded) return;
    STYLE_SHEETS[settings.style]?.();
  }, [settings.style, loaded]);

  // Apply + persist on every change. Re-runs on resolvedMode changes too,
  // since brand colors can differ per scheme (e.g. Material 3 dark).
  // Gated on `loaded`: before that, the DOM keeps the attributes the
  // pre-paint init script stamped (no flash), and storage stays intact.
  useEffect(() => {
    if (!loaded) return;
    applyToDocument(settings, resolvedMode);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // storage full (e.g. huge logo data-URLs) — theme still applies
    }
  }, [settings, resolvedMode, loaded]);

  // Track the OS scheme so consumers (e.g. logo picking) know the
  // effective mode even when settings.mode === "system".
  useEffect(() => {
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const compute = () =>
      setResolvedMode(
        settings.mode === "system"
          ? mql.matches
            ? "dark"
            : "light"
          : settings.mode,
      );
    compute();
    mql.addEventListener("change", compute);
    return () => mql.removeEventListener("change", compute);
  }, [settings.mode]);

  // Ripple origin: one delegated listener stamps the pointer position on
  // any `.ripple` element so the CSS circle expands from the click point.
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (!(e.target instanceof Element)) return;
      const el = e.target.closest<HTMLElement>(".ripple");
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty(
        "--ripple-x",
        `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(2)}%`,
      );
      el.style.setProperty(
        "--ripple-y",
        `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(2)}%`,
      );
    };
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  // Reveal tracking (Fluent): the cursor is a light source. Every
  // `.reveal` / `.reveal-border` element within range gets the pointer
  // position stamped relative to itself — so borders of NEIGHBORING
  // tiles glow too, not just the hovered one. rAF-throttled; elements
  // out of range get the vars cleared (gradient parks off-screen).
  useEffect(() => {
    const RANGE = 320; // px beyond the element's box that still lights up
    let frame = 0;
    let lastX = 0;
    let lastY = 0;

    const sweep = () => {
      frame = 0;
      const els = document.querySelectorAll<HTMLElement>(
        ".reveal, .reveal-border",
      );
      for (const el of els) {
        const r = el.getBoundingClientRect();
        const near =
          lastX > r.left - RANGE &&
          lastX < r.right + RANGE &&
          lastY > r.top - RANGE &&
          lastY < r.bottom + RANGE;
        if (near) {
          el.style.setProperty("--reveal-x", `${(lastX - r.left).toFixed(1)}px`);
          el.style.setProperty("--reveal-y", `${(lastY - r.top).toFixed(1)}px`);
        } else {
          el.style.removeProperty("--reveal-x");
          el.style.removeProperty("--reveal-y");
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (!frame) frame = requestAnimationFrame(sweep);
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const update = useCallback((patch: Partial<ThemeSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => setSettings(DEFAULT_SETTINGS), []);

  const exportTheme = useCallback(() => {
    const blob = new Blob([JSON.stringify(settings, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${settings.whitelabel.brandName
      .toLowerCase()
      .replace(/\s+/g, "-")}-theme.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [settings]);

  const importTheme = useCallback(async (file: File) => {
    const parsed = JSON.parse(await file.text());
    if (!isThemeSettings(parsed)) {
      throw new Error("Not a valid theme settings file");
    }
    setSettings(parsed);
  }, []);

  return (
    <ThemeContext.Provider
      value={{ settings, update, reset, resolvedMode, exportTheme, importTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
