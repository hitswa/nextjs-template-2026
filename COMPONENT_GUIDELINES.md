# Component Guidelines

How to build components that work under **every theme style** (default, bootstrap,
material, fluent, glass, shadcn, contrast), **every locale** (including RTL), and
stay **accessible** — without writing per-theme or per-locale code.

The golden rule behind all three sections: **components never hardcode design,
copy, or format decisions**. They consume tokens, dictionary strings, and
formatter hooks; the theme/i18n systems decide the actual values at runtime.

---

## 1. Theme compatibility

The theming system (`app/theme/`, `app/globals.css`) works in layers: base tokens →
dark mode → theme-style overrides (`[data-theme-style=…]`) → density/radius →
inline brand vars from `ThemeProvider`. A component is theme-compatible when it
only ever touches the **top of that stack** — the generated utilities — and never
skips a layer with a raw value.

### 1.1 Colors: semantic tokens only

Use the token-backed Tailwind utilities. Never a palette color (`bg-blue-600`),
never a hex, never `dark:` variants — dark mode is already inside the tokens.

| Use | For |
| --- | --- |
| `bg-background` | page canvas |
| `bg-surface` | cards, panels, modals |
| `text-foreground` | primary text |
| `text-muted` | secondary text, captions |
| `border-border` | dividers, outlines |
| `bg-primary` / `text-primary-foreground` | brand actions (always pair them) |
| `bg-secondary` / `text-secondary-foreground` | positive money, success |
| `bg-tertiary` / `text-tertiary-foreground` | warnings, highlights |
| `bg-sidebar` / `text-sidebar-foreground` / `text-sidebar-active` | sidebar only |

- **Always pair a `*-foreground` with its background.** `bg-primary text-white`
  breaks the moment a theme variant picks a light primary.
- Derived colors: use `color-mix(in srgb, var(--token) N%, transparent)` or
  opacity modifiers (`bg-primary/10`) — never a second hardcoded shade.

### 1.2 Spacing, radius, type: use the scales, they are live

- **Spacing** (`p-4`, `gap-3`, `h-10`, …) is multiplied by the user's density
  setting. Don't use arbitrary pixel values (`p-[13px]`) — they opt out of density.
- **Radius** (`rounded-lg`, `rounded-2xl`, …) is multiplied by the theme style's
  radius feel and the user's radius override. Never `rounded-[10px]`.
  `rounded-full` is exempt (a circle stays a circle).
- **Text sizes** (`text-sm`, `text-2xl`, …) scale with the user's font-size
  preference. Never a fixed `text-[15px]`. Body text is `text-sm` minimum
  (≥14px at scale 1 — an accessibility floor, see §3).

### 1.3 Shadows, depth, and materials

- Card/panel depth: `shadow-surface` — flat in flat themes, elevated where the
  theme says so. For explicit stacking (menus, dialogs) use
  `shadow-elevation-1/2/3`. Never `shadow-md` or a raw `box-shadow`.
- Translucent overlay surfaces (headers, drawers, dropdowns): the `acrylic`
  utility — near-opaque by default, blurred/tinted in Fluent and Glass.
  Surfaces whose *theme* may make them translucent (e.g. sidebar): add
  `backdrop-surface` so glass themes can blur what's behind.

### 1.4 Interaction effects: opt-in classes, theme-decided visibility

These utilities are safe to put on any interactive element in every theme —
each is invisible unless the active theme style enables it:

- `state-layer` — hover/focus overlay (uses `::before`; don't combine with
  `reveal` on the same element).
- `ripple` — press ripple (uses `::after`; don't combine with `reveal-border`
  on the same element; visible in Material/Bootstrap-style themes only).
- `reveal` / `reveal-border` — Fluent pointer-light effects.
- `focus-ring` — keyboard focus indicator, restyled per theme. Every
  interactive element needs a visible focus state; prefer this utility.

Standard interactive recipe:

```tsx
<button className="ripple state-layer focus-ring rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground">
```

### 1.5 Motion

- Use the `transition` utilities and the named entrance animations
  (`animate-fade-in`, `animate-slide-up`, `animate-scale-in`). Both already
  scale with the user's motion preset and go to zero for
  `prefers-reduced-motion` — you get the a11y behavior for free.
- Custom transitions/animations in CSS must multiply their duration by
  `var(--motion-scale)` and use `var(--motion-ease)`. Never a bare `300ms`.
- Never animate in JS with fixed durations; if unavoidable, read
  `--motion-scale` from the root element first.

### 1.6 Theme don'ts

- No `[data-theme-style=…]` selectors or theme-name conditionals inside
  components. If a theme needs a different look, express it as a **token**
  (define a default in `globals.css` `:root`, override it in the theme's
  stylesheet in `app/theme/styles/`), and consume the token in the component.
- No `dark:` utilities; no `@media (prefers-color-scheme)` in component code.
- No images/illustrations with baked-in theme colors — use `currentColor` SVGs.
- Theme settings come from `useTheme()` (`app/theme/ThemeProvider.tsx`) —
  only for genuinely behavioral needs (e.g. picking a light/dark logo via
  `resolvedMode`), never to branch styling.

---

## 2. I18N compatibility

Routing is `/[lang]/…`; the layout stamps `lang` and `dir` on `<html>`.
Dictionaries are **server-only** (`app/i18n/dictionaries.ts`, `en.json` is the
schema); client components receive resolved strings as props.

### 2.1 Copy: no user-facing string literals in components

- Every visible string — including `aria-label`, `title`, `placeholder`, `alt` —
  comes from the dictionary (`Dictionary` type). Server components call
  `getDictionary(lang)` and pass what the client component needs as props
  (see `dashboard-shell.tsx` for the pattern).
- Adding copy = add the key to `en.json` **and every other dictionary**
  (`hi.json`, `ar.json`). The `I18nDevChecker` flags missing keys and English
  strings leaking into translated pages at dev time.
- Never concatenate translated fragments (`dict.hello + name + "!"`) — word
  order differs per language. Use whole strings with placeholders and replace.
- Intentionally untranslated content (brand names, code, ticker symbols):
  mark the element `translate="no"` — this also exempts it from the dev checker.
- Don't assume string lengths: German ~1.3× English, Tamil longer still.
  Let text wrap; use `min-w-0` + `truncate` deliberately, never fixed widths
  sized to the English copy.

### 2.2 Numbers, money, dates: formatter hooks only

Never `toLocaleString()`, `toFixed()`, template-literal `₹${x}`, or manual
date strings. The providers honor the user's locale *and* their overrides
(numbering system, currency placement, calendar, time zone, 12/24h):

| Need | Hook (`app/i18n/`) |
| --- | --- |
| Money | `useCurrency().formatMoney(amount, currency?)` — also `convert`, `currencyName` |
| Plain numbers / percent | `useNumber().formatNumber(n, opts?)` |
| Locale-aware sort of user strings | `useNumber().compare` |
| Dates & times | `useDateTime().formatDate / formatTime / formatDateTime` |
| Relative time ("3 hours ago") | `useDateTime().formatRelative` |
| Other time zone | `useDateTime().formatInZone` |

- Large ₹ figures are the visual heroes: keep `tabular-nums` on money/number
  columns so digits align.
- For live clocks use `useNow()` — don't roll your own `setInterval`.

### 2.3 RTL: logical properties everywhere

Arabic (and other RTL locales) mirror the entire layout via `dir="rtl"` — but
only if components use **logical** utilities. Physical ones silently break RTL:

| Use (logical) | Never (physical) |
| --- | --- |
| `ps-*` / `pe-*`, `ms-*` / `me-*` | `pl-*` / `pr-*`, `ml-*` / `mr-*` |
| `start-*` / `end-*`, `inset-s-*` / `inset-e-*` | `left-*` / `right-*` |
| `border-s` / `border-e`, `rounded-s-*` / `rounded-e-*` | `border-l` / `border-r`, `rounded-l-*` |
| `text-start` / `text-end` | `text-left` / `text-right` |

- Directional icons (chevrons, arrows meaning "forward/back") must flip in
  RTL: `rtl:-scale-x-100`, or draw with logical positioning.
- Custom CSS: `margin-inline-start`, `inset-inline-end`, etc.
- Test any new screen at `/ar/...` — the `I18nDevChecker` verifies `dir`,
  but only your eyes catch a layout that didn't mirror.

---

## 3. A11Y compatibility

The `A11yDevChecker` runs axe-core against the live DOM in dev — keep the
console clean. Beyond that:

### 3.1 Structure and semantics

- Real elements first: `<button>` for actions, `<a>`/`<Link>` for navigation
  (always `next/link` for internal routes — plain `<a>` full-reloads the app),
  `<nav>`, `<main>`, `<aside>`, one `<h1>` per page with a sane heading order.
- Anything clickable must be keyboard-operable — that comes free with real
  buttons/links; a `div onClick` is a bug.
- Modals/drawers: trap focus with `useModalFocus` (`app/lib/useModalFocus.ts`),
  close on Escape, restore focus on close, and give overlays a real
  (labelled) button role — see the mobile drawer backdrop in
  `dashboard-shell.tsx`.

### 3.2 Labels and announcements

- Icon-only buttons: `aria-label` (from the dictionary — see §2.1).
- Decorative icons/placeholders: `aria-hidden="true"`.
- Inputs: a real `<label>` (or `aria-label`); `placeholder` is not a label.
- Async updates the user must notice (sync finished, error toast): a
  polite live region (`aria-live="polite"` / `role="status"`).
- Current nav item: `aria-current="page"`.

### 3.3 Visual accessibility

- Contrast: WCAG AA (4.5:1 body text). Using the semantic tokens (§1.1) keeps
  you safe in every theme — one more reason never to invent colors. `text-muted`
  is tuned to pass on `bg-background`/`bg-surface`; don't put it on brand fills.
- **Color is never the only signal**: pair red/green money with a sign, icon,
  or label. (Emerald = positive, red = negative — plus the ± sign.)
- Body text ≥14px → `text-sm` minimum (§1.2). Never disable zoom.
- Focus must be visible: `focus-ring` on every interactive element (§1.4).
- Motion sensitivity is handled by the motion tokens (§1.5) — as long as you
  didn't hardcode durations.

---

## 4. Pre-merge checklist

Cycle through the theme settings panel and locales while the dev checkers run:

- [ ] Looks correct in **all theme styles** × light & dark × tight/loose
      density × radius none/full — no hardcoded color/spacing/radius survives.
- [ ] All copy (incl. `aria-*`, `placeholder`, `title`, `alt`) comes from the
      dictionary; keys exist in **every** locale JSON.
- [ ] All numbers, money, dates go through the formatter hooks; money uses
      `tabular-nums`.
- [ ] `/ar/...` mirrors correctly — no physical `left/right/pl/pr` utilities,
      directional icons flip.
- [ ] Fully keyboard-operable; focus visible (`focus-ring`); modal focus trapped.
- [ ] Console clean: no `[a11y]` and no `[i18n]` findings from the dev checkers.
