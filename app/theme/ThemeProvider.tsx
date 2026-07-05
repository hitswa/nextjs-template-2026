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
} from "./theme-config";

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

function applyToDocument(settings: ThemeSettings) {
  const el = document.documentElement;

  el.dataset.themeStyle = settings.style;
  el.dataset.density = settings.density;
  el.dataset.motion = settings.motion;

  if (settings.radius === "auto") delete el.dataset.radius;
  else el.dataset.radius = settings.radius;

  if (settings.mode === "system") delete el.dataset.theme;
  else el.dataset.theme = settings.mode;

  const vars = cssVarsFor(settings);
  for (const [name, value] of Object.entries(vars)) {
    el.style.setProperty(name, value);
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>(DEFAULT_SETTINGS);
  const [resolvedMode, setResolvedMode] = useState<"light" | "dark">("light");

  // Load persisted settings once on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isThemeSettings(parsed)) setSettings(parsed);
      }
    } catch {
      // corrupt storage — fall back to defaults
    }
  }, []);

  // Apply + persist on every change.
  useEffect(() => {
    applyToDocument(settings);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // storage full (e.g. huge logo data-URLs) — theme still applies
    }
  }, [settings]);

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
