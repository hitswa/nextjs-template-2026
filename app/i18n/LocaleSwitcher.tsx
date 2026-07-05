"use client";

import { usePathname, useRouter } from "next/navigation";
import { languageCatalog, type Locale } from "./config";

/** Swaps the locale segment of the current URL, keeping the rest.
 *  Lists the full language catalog; untranslated locales fall back to
 *  English copy server-side. */
export function LocaleSwitcher({
  current,
  label,
}: {
  current: Locale;
  label: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const change = (next: string) => {
    const segments = pathname.split("/");
    segments[1] = next;
    router.push(segments.join("/") || `/${next}`);
  };

  return (
    <select
      value={current}
      onChange={(e) => change(e.target.value)}
      aria-label={label}
      className="focus-ring h-9 max-w-36 rounded-lg border border-border bg-surface px-2 text-sm text-foreground"
    >
      {languageCatalog.map(({ code, name, label: english }) => (
        <option key={code} value={code}>
          {name}
          {name !== english ? ` — ${english}` : ""}
        </option>
      ))}
    </select>
  );
}
