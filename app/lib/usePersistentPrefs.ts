"use client";

import { useCallback, useEffect, useState } from "react";

/*
 * Preference state persisted to localStorage — the shared pattern
 * behind the theme / date-time / currency / number / region providers.
 *
 * Rules encoded here (learned the hard way):
 *  - never persist before the initial load has completed, or a remount
 *    (e.g. a locale switch remounting the [lang] layout) overwrites the
 *    user's stored settings with defaults;
 *  - merge stored values over defaults, so settings saved before a
 *    field existed self-heal instead of stamping "undefined";
 *  - corrupt/unavailable storage degrades to defaults, never throws.
 */
export function usePersistentPrefs<T extends object>(
  storageKey: string,
  defaults: T,
  isValid: (value: unknown) => boolean,
) {
  const [prefs, setPrefs] = useState<T>(defaults);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let stored: T | null = null;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isValid(parsed)) stored = { ...defaults, ...parsed };
      }
    } catch {
      // corrupt storage — keep defaults
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration: localStorage cannot be read during SSR, so the persisted value can only be adopted after mount; runs exactly once
    if (stored) setPrefs(stored);
    setLoaded(true);
    // defaults/isValid are module-level constants at every call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(prefs));
    } catch {
      // storage full/unavailable — prefs still work for the session
    }
  }, [prefs, loaded, storageKey]);

  const update = useCallback((patch: Partial<T>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => setPrefs(defaults), [defaults]);

  return { prefs, setPrefs, update, reset, loaded };
}
