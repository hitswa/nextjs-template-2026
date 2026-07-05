/*
 * Locale-routing proxy (Next.js `proxy.ts` file convention).
 *
 * Every request without a locale prefix is redirected to its localized
 * path (/dashboard → /en/dashboard), negotiated from the Accept-Language
 * header against our supported locales.
 */

import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, hasLocale, locales } from "./app/i18n/config";

/** Minimal Accept-Language negotiation: parse q-weighted tags, best
 *  exact match wins, then base-language match (en-GB → en). */
function negotiateLocale(header: string | null): string {
  if (!header) return defaultLocale;

  const preferred = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return {
        tag: tag.trim().toLowerCase(),
        quality: q ? parseFloat(q.split("=")[1]) : 1,
      };
    })
    .filter((p) => p.tag && !Number.isNaN(p.quality))
    .sort((a, b) => b.quality - a.quality);

  for (const { tag } of preferred) {
    if (hasLocale(tag)) return tag;
    const base = tag.split("-")[0];
    if (hasLocale(base)) return base;
  }
  return defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const pathnameHasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (pathnameHasLocale) return;

  const locale = negotiateLocale(request.headers.get("accept-language"));
  request.nextUrl.pathname = `/${locale}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // skip Next internals, API routes, and files with extensions (assets)
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
