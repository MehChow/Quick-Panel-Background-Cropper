import type { ButtonIdentifierContentMode } from "./button-identifier-content";

export type ButtonIdentifierBackgroundTheme = "light" | "dark";
export type ButtonIdentifierPart = "circle" | "icon" | "label";

export interface ButtonIdentifierPartAppearance {
  color: string;
  opacity: number;
}

export interface ButtonIdentifierAppearance {
  circle: ButtonIdentifierPartAppearance;
  icon: ButtonIdentifierPartAppearance;
  label: ButtonIdentifierPartAppearance;
}

export interface HsvColor {
  h: number;
  s: number;
  v: number;
}

export const defaultButtonIdentifierBackgroundTheme: ButtonIdentifierBackgroundTheme =
  "dark";
export const defaultButtonIdentifierColor = "#FFFFFF";
export const defaultButtonIdentifierPartOpacity = 70;

export const defaultButtonIdentifierAppearance: ButtonIdentifierAppearance = {
  circle: {
    color: "#666666",
    opacity: defaultButtonIdentifierPartOpacity,
  },
  icon: {
    color: defaultButtonIdentifierColor,
    opacity: defaultButtonIdentifierPartOpacity,
  },
  label: {
    color: "#666666",
    opacity: defaultButtonIdentifierPartOpacity,
  },
};

export function normalizeButtonIdentifierColor(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const compact = value.trim().replace(/^#/, "");
  return /^[0-9a-fA-F]{6}$/.test(compact)
    ? `#${compact.toUpperCase()}`
    : null;
}

export function normalizeButtonIdentifierBackgroundTheme(
  value: unknown,
): ButtonIdentifierBackgroundTheme | null {
  return value === "light" || value === "dark" ? value : null;
}

export function getButtonIdentifierBackgroundColor(
  theme: ButtonIdentifierBackgroundTheme,
): "#666666" | "#FFFFFF" {
  return theme === "light" ? "#FFFFFF" : "#666666";
}

export function clampButtonIdentifierOpacity(
  value: unknown,
  fallback = defaultButtonIdentifierPartOpacity,
): number {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 100
    ? Math.round(value)
    : fallback;
}

export function normalizeButtonIdentifierPartAppearance(
  value: unknown,
  fallback: ButtonIdentifierPartAppearance,
): ButtonIdentifierPartAppearance {
  if (!value || typeof value !== "object") {
    return { ...fallback };
  }
  const record = value as Partial<ButtonIdentifierPartAppearance>;
  return {
    color: normalizeButtonIdentifierColor(record.color) ?? fallback.color,
    opacity: clampButtonIdentifierOpacity(record.opacity, fallback.opacity),
  };
}

export function normalizeButtonIdentifierAppearance(
  value: unknown,
): ButtonIdentifierAppearance {
  if (!value || typeof value !== "object") {
    return cloneButtonIdentifierAppearance(defaultButtonIdentifierAppearance);
  }
  const record = value as Partial<ButtonIdentifierAppearance>;
  return {
    circle: normalizeButtonIdentifierPartAppearance(
      record.circle,
      defaultButtonIdentifierAppearance.circle,
    ),
    icon: normalizeButtonIdentifierPartAppearance(
      record.icon,
      defaultButtonIdentifierAppearance.icon,
    ),
    label: normalizeButtonIdentifierPartAppearance(
      record.label,
      defaultButtonIdentifierAppearance.label,
    ),
  };
}

export function cloneButtonIdentifierAppearance(
  appearance: ButtonIdentifierAppearance,
): ButtonIdentifierAppearance {
  return {
    circle: { ...appearance.circle },
    icon: { ...appearance.icon },
    label: { ...appearance.label },
  };
}

export function getVisibleIdentifierParts(
  contentMode: ButtonIdentifierContentMode,
): ButtonIdentifierPart[] {
  return contentMode === "icon"
    ? ["circle", "icon"]
    : ["circle", "icon", "label"];
}

export function getMatchingNeutralPreset(
  appearance: ButtonIdentifierAppearance,
  contentMode: ButtonIdentifierContentMode,
): ButtonIdentifierBackgroundTheme | null {
  const circle = appearance.circle.color;
  const label = appearance.label.color;
  const matchesColor = (target: "#FFFFFF" | "#666666") =>
    contentMode === "icon"
      ? circle === target
      : circle === target && label === target;
  if (matchesColor("#FFFFFF")) return "light";
  if (matchesColor("#666666")) return "dark";
  return null;
}

export function applyNeutralPresetToAppearance(
  appearance: ButtonIdentifierAppearance,
  theme: ButtonIdentifierBackgroundTheme,
  contentMode: ButtonIdentifierContentMode,
): ButtonIdentifierAppearance {
  const neutral = getButtonIdentifierBackgroundColor(theme);
  return {
    circle: { ...appearance.circle, color: neutral },
    icon: { ...appearance.icon },
    label:
      contentMode === "icon"
        ? { ...appearance.label }
        : { ...appearance.label, color: neutral },
  };
}

export function hasMixedVisibleOpacity(
  appearance: ButtonIdentifierAppearance,
  contentMode: ButtonIdentifierContentMode,
): boolean {
  const parts = getVisibleIdentifierParts(contentMode);
  const first = appearance[parts[0]].opacity;
  return parts.some((part) => appearance[part].opacity !== first);
}

export function restoreDefaultAppearanceForQuick(
  appearance: ButtonIdentifierAppearance,
  contentMode: ButtonIdentifierContentMode,
): ButtonIdentifierAppearance {
  return {
    circle: { ...defaultButtonIdentifierAppearance.circle },
    icon: { ...defaultButtonIdentifierAppearance.icon },
    label:
      contentMode === "icon"
        ? { ...appearance.label }
        : { ...defaultButtonIdentifierAppearance.label },
  };
}

export function restoreDefaultAppearanceForPart(
  appearance: ButtonIdentifierAppearance,
  part: ButtonIdentifierPart,
): ButtonIdentifierAppearance {
  return {
    ...cloneButtonIdentifierAppearance(appearance),
    [part]: { ...defaultButtonIdentifierAppearance[part] },
  };
}

export function hexToHsv(hex: string): HsvColor {
  const normalized = normalizeButtonIdentifierColor(hex) ?? "#FFFFFF";
  const r = Number.parseInt(normalized.slice(1, 3), 16) / 255;
  const g = Number.parseInt(normalized.slice(3, 5), 16) / 255;
  const b = Number.parseInt(normalized.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  if (delta > 0) {
    if (max === r) {
      h = 60 * (((g - b) / delta) % 6);
    } else if (max === g) {
      h = 60 * ((b - r) / delta + 2);
    } else {
      h = 60 * ((r - g) / delta + 4);
    }
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : (delta / max) * 100;
  const v = max * 100;
  return { h, s, v };
}

export function hsvToHex({ h, s, v }: HsvColor): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const val = Math.max(0, Math.min(100, v)) / 100;
  const c = val * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = val - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (channel: number) =>
    Math.round((channel + m) * 255)
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function formatHsvString({ h, s, v }: HsvColor): string {
  const hue = Math.round(((h % 360) + 360) % 360) % 360;
  const sat = Math.round(Math.max(0, Math.min(100, s)));
  const val = Math.round(Math.max(0, Math.min(100, v)));
  return `hsv(${hue}, ${sat}%, ${val}%)`;
}

export function parseHsvString(value: unknown): HsvColor | null {
  if (typeof value !== "string") return null;
  const match = value
    .trim()
    .match(/^hsva?\(\s*([\d.]+)\s*,\s*([\d.]+)%?\s*,\s*([\d.]+)%?(?:\s*,\s*[\d.]+%?)?\s*\)$/i);
  if (!match) return null;
  const h = Number(match[1]);
  const s = Number(match[2]);
  const v = Number(match[3]);
  if (!Number.isFinite(h) || !Number.isFinite(s) || !Number.isFinite(v)) {
    return null;
  }
  return {
    h: ((h % 360) + 360) % 360,
    s: Math.max(0, Math.min(100, s)),
    v: Math.max(0, Math.min(100, v)),
  };
}

export function getSwatchRelativeLuminance(hex: string): number {
  const normalized = normalizeButtonIdentifierColor(hex);
  if (!normalized) return 0;
  const toLinear = (channel: number) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const r = toLinear(Number.parseInt(normalized.slice(1, 3), 16));
  const g = toLinear(Number.parseInt(normalized.slice(3, 5), 16));
  const b = toLinear(Number.parseInt(normalized.slice(5, 7), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function isDarkSwatchColor(hex: string): boolean {
  return getSwatchRelativeLuminance(hex) < 0.22;
}
