"use client";

import { useState, useSyncExternalStore } from "react";

/*
 * Current time as an external store, ticking every `intervalMs`.
 *
 * Returns null on the server and during hydration (so server HTML and
 * the first client render match), then the live Date once subscribed.
 * useSyncExternalStore is the lint-clean way to do this — the naive
 * setState-in-effect clock triggers the react-compiler cascading-render
 * rule.
 */
export function useNow(intervalMs: number): Date | null {
  const [store] = useState(() => {
    let current: Date | null = null;
    let timer: ReturnType<typeof setInterval> | null = null;
    const listeners = new Set<() => void>();

    return {
      subscribe(onChange: () => void) {
        listeners.add(onChange);
        if (timer === null) {
          current = new Date();
          timer = setInterval(() => {
            current = new Date();
            for (const l of listeners) l();
          }, intervalMs);
        }
        return () => {
          listeners.delete(onChange);
          if (listeners.size === 0 && timer !== null) {
            clearInterval(timer);
            timer = null;
          }
        };
      },
      getSnapshot: () => current,
      getServerSnapshot: () => null,
    };
  });

  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );
}
