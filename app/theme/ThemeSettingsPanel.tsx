"use client";

/*
 * Theme settings panel — a floating "⚙ Theme" button that opens a drawer
 * with every customisation option: style, variant, mode, colors, density,
 * radius, motion, whitelabeling, and export/import. Drives everything
 * through useTheme(); it owns no theme logic itself.
 */

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useTheme } from "./ThemeProvider";
import { useModalFocus } from "../lib/useModalFocus";
import {
  FONT_SCALE_MAX,
  FONT_SCALE_MIN,
  FONT_SCALE_STEP,
  THEME_STYLES,
  clampFontScale,
  resolveColors,
  type BrandColors,
  type Density,
  type MotionPreset,
  type RadiusScale,
  type ThemeSettings,
  type ThemeStyle,
} from "./theme-config";

const MODES = ["system", "light", "dark"] as const;
const DENSITIES: Density[] = ["tight", "medium", "loose"];
const RADII: RadiusScale[] = ["auto", "none", "sm", "md", "lg", "full"];
const MOTIONS: MotionPreset[] = ["none", "minimal", "smooth", "playful"];
const LOGO_SLOTS = [
  ["lightLarge", "Light · large"],
  ["lightSmall", "Light · small"],
  ["darkLarge", "Dark · large"],
  ["darkSmall", "Dark · small"],
] as const;

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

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

export function ThemeSettingsPanel() {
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
  const [importError, setImportError] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const { settings, update, reset, resolvedMode, exportTheme, importTheme } =
    useTheme();

  const colors = resolveColors(settings, resolvedMode);
  const variants = Object.keys(THEME_STYLES[settings.style].variants);

  const setColor = (key: keyof BrandColors, value: string) =>
    update({ customColors: { ...settings.customColors, [key]: value } });

  const setLogo = async (
    slot: keyof ThemeSettings["whitelabel"]["logos"],
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    update({
      whitelabel: {
        ...settings.whitelabel,
        logos: { ...settings.whitelabel.logos, [slot]: dataUrl },
      },
    });
  };

  const onImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      await importTheme(file);
      setImportError(null);
    } catch {
      setImportError("Invalid theme file");
    }
  };

  return (
    <>
      {/* Floating opener */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-10 inset-e-6 z-50 rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow-lg transition hover:opacity-90"
      >
        ⚙ Theme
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
            aria-labelledby="theme-settings-title"
            className="fixed inset-y-0 inset-e-0 z-50 flex w-80 flex-col gap-4 overflow-y-auto acrylic p-5 text-foreground shadow-2xl animate-slide-up"
          >
            <div className="flex items-center justify-between">
              <h2 id="theme-settings-title" className="text-base font-semibold">
                Theme settings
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

            <Section title="Theme style">
              <Chips
                options={Object.keys(THEME_STYLES) as ThemeStyle[]}
                value={settings.style}
                onPick={(style) =>
                  update({ style, variant: "default", customColors: undefined })
                }
              />
            </Section>

            <Section title="Color variant">
              <Chips
                options={variants}
                value={settings.variant}
                onPick={(variant) =>
                  update({ variant, customColors: undefined })
                }
              />
            </Section>

            <Section title="Custom colors">
              <div className="flex items-center gap-3">
                {(["primary", "secondary", "tertiary"] as const).map((key) => (
                  <label key={key} className="flex flex-col items-center gap-1">
                    <input
                      type="color"
                      value={colors[key]}
                      onChange={(e) => setColor(key, e.target.value)}
                      className="size-9 cursor-pointer rounded border border-border bg-surface"
                    />
                    <span className="text-[10px] capitalize text-muted">
                      {key}
                    </span>
                  </label>
                ))}
                {settings.customColors && (
                  <button
                    type="button"
                    onClick={() => update({ customColors: undefined })}
                    className="ms-auto self-start text-xs text-primary hover:underline min-h-[24px]"
                  >
                    Clear
                  </button>
                )}
              </div>
            </Section>

            <Section title="Mode">
              <Chips
                options={MODES}
                value={settings.mode}
                onPick={(mode) => update({ mode })}
              />
            </Section>

            <Section title="Spacing density">
              <Chips
                options={DENSITIES}
                value={settings.density}
                onPick={(density) => update({ density })}
              />
            </Section>

            <Section title="Font size">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease font size"
                  disabled={settings.fontScale <= FONT_SCALE_MIN}
                  onClick={() =>
                    update({
                      fontScale: clampFontScale(
                        settings.fontScale - FONT_SCALE_STEP,
                      ),
                    })
                  }
                  className="focus-ring size-8 rounded-md border border-border bg-surface text-sm hover:bg-foreground/5 disabled:opacity-40"
                >
                  A−
                </button>
                <span className="w-12 text-center text-xs text-muted">
                  {Math.round(settings.fontScale * 100)}%
                </span>
                <button
                  type="button"
                  aria-label="Increase font size"
                  disabled={settings.fontScale >= FONT_SCALE_MAX}
                  onClick={() =>
                    update({
                      fontScale: clampFontScale(
                        settings.fontScale + FONT_SCALE_STEP,
                      ),
                    })
                  }
                  className="focus-ring size-8 rounded-md border border-border bg-surface text-sm hover:bg-foreground/5 disabled:opacity-40"
                >
                  A+
                </button>
                {settings.fontScale !== 1 && (
                  <button
                    type="button"
                    onClick={() => update({ fontScale: 1 })}
                    className="ms-auto text-xs text-primary hover:underline min-h-[24px]"
                  >
                    Reset
                  </button>
                )}
              </div>
            </Section>

            <Section title="Corner radius">
              <Chips
                options={RADII}
                value={settings.radius}
                onPick={(radius) => update({ radius })}
              />
            </Section>

            <Section title="Animations">
              <Chips
                options={MOTIONS}
                value={settings.motion}
                onPick={(motion) => update({ motion })}
              />
            </Section>

            <Section title="Whitelabel">
              <div className="flex flex-col gap-2">
                <input
                  type="text"
                  aria-label="Brand name"
                  value={settings.whitelabel.brandName}
                  onChange={(e) =>
                    update({
                      whitelabel: {
                        ...settings.whitelabel,
                        brandName: e.target.value,
                      },
                    })
                  }
                  placeholder="Brand name"
                  className="h-9 rounded-md border border-border bg-background px-3 text-sm"
                />
                <input
                  type="text"
                  aria-label="Tagline"
                  value={settings.whitelabel.tagline ?? ""}
                  onChange={(e) =>
                    update({
                      whitelabel: {
                        ...settings.whitelabel,
                        tagline: e.target.value,
                      },
                    })
                  }
                  placeholder="Tagline"
                  className="h-9 rounded-md border border-border bg-background px-3 text-sm"
                />
                {LOGO_SLOTS.map(([slot, label]) => (
                  <div key={slot} className="flex items-center gap-2 text-xs">
                    <span className="w-24 shrink-0 text-muted">{label}</span>
                    {settings.whitelabel.logos[slot] ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={settings.whitelabel.logos[slot]}
                          alt={label}
                          className="h-6 max-w-20 rounded bg-foreground/5 object-contain px-1"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            update({
                              whitelabel: {
                                ...settings.whitelabel,
                                logos: {
                                  ...settings.whitelabel.logos,
                                  [slot]: undefined,
                                },
                              },
                            })
                          }
                          className="text-primary hover:underline"
                        >
                          Remove
                        </button>
                      </>
                    ) : (
                      <input
                        type="file"
                        accept="image/*"
                        aria-label={`Upload logo: ${label}`}
                        onChange={(e) => setLogo(slot, e)}
                        className="text-xs"
                      />
                    )}
                  </div>
                ))}
              </div>
            </Section>

            <Section title="Backup">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={exportTheme}
                  className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition hover:opacity-90"
                >
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="rounded-md border border-border px-3 py-1.5 text-xs transition hover:bg-foreground/5"
                >
                  Import…
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json"
                  aria-label="Import theme file"
                  onChange={onImport}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={reset}
                  className="ms-auto text-xs text-muted hover:text-foreground hover:underline min-h-[24px]"
                >
                  Reset all
                </button>
              </div>
              {importError && (
                <div className="mt-2 text-xs text-red-500">{importError}</div>
              )}
            </Section>
          </div>
        </>
      )}
    </>
  );
}
