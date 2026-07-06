"use client";

/*
 * Date/time settings drawer — a floating "🌐 Date & time" button (above
 * the theme button) opening a panel with: time format, date style,
 * calendar system, numbering system, and time zone. A live preview
 * shows the current instant formatted with the active preferences and
 * converted into a few reference zones.
 */

import { useEffect, useState } from "react";
import { useDateTime } from "./DateTimeProvider";
import { useModalFocus } from "../lib/useModalFocus";
import { useCurrency } from "./CurrencyProvider";
import { useNow } from "./useNow";
import {
  availableTimeZones,
  CALENDARS,
  DATE_STYLES,
  NUMBERING_SYSTEMS,
  TIME_FORMATS,
} from "./datetime-config";
import {
  availableCurrencies,
  CONVERSION_CURRENCIES,
  CURRENCY_DISPLAYS,
  CURRENCY_PLACEMENTS,
  SAMPLE_RATES,
} from "./currency-config";
import { useNumber } from "./NumberProvider";
import {
  CASE_FIRSTS,
  DECIMAL_SEPS,
  GROUP_SEPS,
  GROUPING_MODES,
  NEGATIVE_STYLES,
} from "./number-config";
import { useRegion } from "./RegionProvider";
import {
  CONTINENTS,
  MEASUREMENT_SYSTEMS,
  NAME_ORDERS,
  PAPER_SIZES,
  PHONE_FORMATS,
} from "./region-config";

const CONVERSION_ZONES = ["UTC", "America/New_York", "Asia/Dubai"];

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-border pb-4">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
        {title}
      </div>
      {children}
    </div>
  );
}

function Chips<T extends string>({
  options,
  value,
  onPick,
}: {
  options: readonly T[];
  value: T;
  onPick: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          aria-pressed={value === opt}
          onClick={() => onPick(opt)}
          className={`min-h-[24px] min-w-[24px] rounded-md border px-2.5 py-1 text-xs capitalize transition ${
            value === opt
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-surface hover:bg-foreground/5"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

/* Live clock — mounted only while the drawer is open, so the 1s tick
   doesn't run in the background. */
function LivePreview() {
  const {
    resolvedTimeZone,
    formatDate,
    formatTime,
    formatInZone,
    formatRelative,
  } = useDateTime();
  const now = useNow(1000);
  if (!now) return null;

  return (
    <div className="rounded-xl border border-border bg-background p-4 text-sm">
      <div className="font-medium">{formatDate(now)}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">
        {formatTime(now)}
      </div>
      <div className="mt-1 text-xs text-muted">
        {resolvedTimeZone} ·{" "}
        {formatRelative(new Date(now.getTime() - 3 * 3600_000), now)}
      </div>
      <div className="mt-3 flex flex-col gap-1 border-t border-border pt-2 text-xs text-muted">
        {CONVERSION_ZONES.filter((z) => z !== resolvedTimeZone).map((zone) => (
          <div key={zone} className="flex justify-between gap-2">
            <span>{zone}</span>
            <span className="tabular-nums">{formatInZone(now, zone)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Currency preview: a sample amount in the active currency plus its
   conversion into the reference currencies (sample rates). */
function MoneyPreview() {
  const { prefs, formatMoney, convert, currencyName } = useCurrency();
  const sample = 48250000;

  return (
    <div className="rounded-xl border border-border bg-background p-4 text-sm">
      <div className="text-xs text-muted">{currencyName(prefs.currency)}</div>
      <div className="mt-1 text-xl font-semibold tabular-nums">
        {formatMoney(sample)}
      </div>
      <div className="mt-3 flex flex-col gap-1 border-t border-border pt-2 text-xs text-muted">
        {CONVERSION_CURRENCIES.filter((c) => c !== prefs.currency).map((c) => {
          const converted = convert(sample, prefs.currency, c);
          return (
            <div key={c} className="flex justify-between gap-2">
              <span>{c}</span>
              <span className="tabular-nums">
                {converted === null ? "no rate" : formatMoney(converted, c)}
              </span>
            </div>
          );
        })}
        {!(prefs.currency in SAMPLE_RATES) && (
          <div className="text-tertiary">
            No sample rate for {prefs.currency} — conversion needs a rates
            API.
          </div>
        )}
      </div>
    </div>
  );
}

/* Number preview: formatted samples + a live sort of a tricky list. */
const SORT_SAMPLE = ["item10", "item2", "Zebra", "apple", "Éclair", "item1"];

function NumberPreview() {
  const { formatNumber, compare } = useNumber();
  return (
    <div className="rounded-xl border border-border bg-background p-4 text-sm">
      <div className="flex flex-col gap-1 tabular-nums">
        <div className="flex justify-between gap-2">
          <span className="text-xs text-muted">positive</span>
          <span>{formatNumber(12345678.91)}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-xs text-muted">negative</span>
          <span>{formatNumber(-98765.43)}</span>
        </div>
      </div>
      <div className="mt-3 border-t border-border pt-2 text-xs text-muted">
        sorted: {[...SORT_SAMPLE].sort(compare).join(" · ")}
      </div>
    </div>
  );
}

/* Region preview: units, paper, a sample address / phone / name in the
   selected country's conventions. */
function RegionPreview() {
  const {
    prefs,
    regionName,
    resolved,
    formatLength,
    formatWeight,
    formatTemperature,
    formatAddress,
    formatPhone,
    formatName,
  } = useRegion();

  const address = formatAddress({
    street: "221B Baker Street",
    city: "Mumbai",
    state: "Maharashtra",
    postal: "400001",
    country: regionName(prefs.region),
  });

  return (
    <div className="rounded-xl border border-border bg-background p-4 text-sm">
      <div className="flex justify-between gap-2">
        <span className="font-medium">{regionName(prefs.region)}</span>
        <span className="text-xs text-muted">
          {/* bidi-isolate: calling codes stay LTR inside RTL text */}
          <bdi dir="ltr">{resolved.callingCode}</bdi> ·{" "}
          {resolved.paper.toUpperCase()}
        </span>
      </div>
      <div className="mt-2 text-xs text-muted">
        {formatLength(5000)} · {formatWeight(70)} · {formatTemperature(25)}
      </div>
      <div className="mt-3 whitespace-pre-line border-t border-border pt-2 text-xs">
        {address.join("\n")}
      </div>
      <div className="mt-2 text-xs text-muted">
        <bdi dir="ltr">{formatPhone("9876543210")}</bdi> ·{" "}
        {formatName({ title: "Dr.", given: "Rahul", family: "Sharma" })} ·{" "}
        {resolved.postalLabel}
      </div>
    </div>
  );
}

export function DateTimeSettingsPanel() {
  const [open, setOpen] = useState(false);

  const dialogRef = useModalFocus<HTMLDivElement>(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  const { prefs, update, reset } = useDateTime();
  const currency = useCurrency();
  const number = useNumber();
  const region = useRegion();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="focus-ring fixed bottom-24 inset-e-6 z-50 rounded-full bg-surface px-4 py-3 text-sm font-medium text-foreground shadow-lg border border-border transition hover:bg-foreground/5"
      >
        🌐 Regional
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close"
            tabIndex={-1}
            className="fixed inset-0 z-50 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="regional-settings-title"
            className="fixed inset-y-0 inset-e-0 z-50 flex w-80 flex-col gap-4 overflow-y-auto acrylic p-5 text-foreground shadow-2xl animate-slide-up"
          >
            <div className="flex items-center justify-between">
              <h2 id="regional-settings-title" className="text-base font-semibold">
                Regional settings
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="min-h-[24px] min-w-[24px] rounded-md px-2 py-1 text-sm hover:bg-foreground/5"
              >
                ✕
              </button>
            </div>

            {/* Live preview with the active preferences */}
            <LivePreview />

            <Section title="Time format">
              <Chips
                options={TIME_FORMATS}
                value={prefs.timeFormat}
                onPick={(timeFormat) => update({ timeFormat })}
              />
            </Section>

            <Section title="Date style">
              <Chips
                options={DATE_STYLES}
                value={prefs.dateStyle}
                onPick={(dateStyle) => update({ dateStyle })}
              />
            </Section>

            <Section title="Calendar system">
              <select
                aria-label="Calendar system"
                value={prefs.calendar}
                onChange={(e) => update({ calendar: e.target.value })}
                className="focus-ring h-9 w-full rounded-lg border border-border bg-surface px-2 text-sm"
              >
                {CALENDARS.map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </Section>

            <Section title="Numbering system">
              <select
                aria-label="Numbering system"
                value={prefs.numberingSystem}
                onChange={(e) => update({ numberingSystem: e.target.value })}
                className="focus-ring h-9 w-full rounded-lg border border-border bg-surface px-2 text-sm"
              >
                {NUMBERING_SYSTEMS.map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </Section>

            <Section title="Time zone">
              <select
                aria-label="Time zone"
                value={prefs.timeZone}
                onChange={(e) => update({ timeZone: e.target.value })}
                className="focus-ring h-9 w-full rounded-lg border border-border bg-surface px-2 text-sm"
              >
                <option value="auto">Auto (system)</option>
                {availableTimeZones().map((zone) => (
                  <option key={zone} value={zone}>
                    {zone}
                  </option>
                ))}
              </select>
            </Section>

            <MoneyPreview />

            <Section title="Currency">
              <select
                aria-label="Currency"
                value={currency.prefs.currency}
                onChange={(e) => currency.update({ currency: e.target.value })}
                className="focus-ring h-9 w-full rounded-lg border border-border bg-surface px-2 text-sm"
              >
                {availableCurrencies().map((code) => (
                  <option key={code} value={code}>
                    {code} — {currency.currencyName(code)}
                  </option>
                ))}
              </select>
            </Section>

            <Section title="Currency display">
              <Chips
                options={CURRENCY_DISPLAYS}
                value={currency.prefs.display}
                onPick={(display) => currency.update({ display })}
              />
            </Section>

            <Section title="Currency placement">
              <Chips
                options={CURRENCY_PLACEMENTS}
                value={currency.prefs.placement}
                onPick={(placement) => currency.update({ placement })}
              />
            </Section>

            <NumberPreview />

            <Section title="Negative numbers">
              <Chips
                options={NEGATIVE_STYLES}
                value={number.prefs.negative}
                onPick={(negative) => number.update({ negative })}
              />
            </Section>

            <Section title="Decimal separator">
              <Chips
                options={DECIMAL_SEPS}
                value={number.prefs.decimalSeparator}
                onPick={(decimalSeparator) =>
                  number.update({ decimalSeparator })
                }
              />
            </Section>

            <Section title="Thousands separator">
              <Chips
                options={GROUP_SEPS}
                value={number.prefs.groupSeparator}
                onPick={(groupSeparator) => number.update({ groupSeparator })}
              />
            </Section>

            <Section title="Digit grouping">
              <Chips
                options={GROUPING_MODES}
                value={number.prefs.grouping}
                onPick={(grouping) => number.update({ grouping })}
              />
            </Section>

            <Section title="Sorting">
              <div className="flex flex-col gap-2">
                <Chips
                  options={["numeric", "literal"] as const}
                  value={number.prefs.numericSort ? "numeric" : "literal"}
                  onPick={(v) => number.update({ numericSort: v === "numeric" })}
                />
                <Chips
                  options={CASE_FIRSTS}
                  value={number.prefs.caseFirst}
                  onPick={(caseFirst) => number.update({ caseFirst })}
                />
              </div>
            </Section>

            <RegionPreview />

            <Section title="Country / region">
              <select
                aria-label="Country or region"
                value={region.prefs.region}
                onChange={(e) => region.update({ region: e.target.value })}
                className="focus-ring h-9 w-full rounded-lg border border-border bg-surface px-2 text-sm"
              >
                {CONTINENTS.map((continent) => (
                  <optgroup
                    key={continent.code}
                    label={continent.label}
                  >
                    {[...continent.countries]
                      .sort((a, b) =>
                        region
                          .regionName(a)
                          .localeCompare(region.regionName(b)),
                      )
                      .map((code) => (
                        <option key={code} value={code}>
                          {region.regionName(code)}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </Section>

            <Section title="Measurement units">
              <Chips
                options={MEASUREMENT_SYSTEMS}
                value={region.prefs.measurement}
                onPick={(measurement) => region.update({ measurement })}
              />
            </Section>

            <Section title="Paper size">
              <Chips
                options={PAPER_SIZES}
                value={region.prefs.paper}
                onPick={(paper) => region.update({ paper })}
              />
            </Section>

            <Section title="Name order">
              <Chips
                options={NAME_ORDERS}
                value={region.prefs.nameOrder}
                onPick={(nameOrder) => region.update({ nameOrder })}
              />
            </Section>

            <Section title="Phone format">
              <Chips
                options={PHONE_FORMATS}
                value={region.prefs.phoneFormat}
                onPick={(phoneFormat) => region.update({ phoneFormat })}
              />
            </Section>

            <button
              type="button"
              onClick={() => {
                reset();
                currency.reset();
                number.reset();
                region.reset();
              }}
              className="self-start text-xs text-primary hover:underline min-h-[24px]"
            >
              Reset to defaults
            </button>
          </div>
        </>
      )}
    </>
  );
}
