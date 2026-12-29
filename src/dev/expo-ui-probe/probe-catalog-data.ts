import type { ProbeLocale } from "./probe-copy";

export interface ProbeCatalogItem {
  id: string;
  labels: Record<ProbeLocale, string>;
  category: "built-in" | "custom";
}

export const PROBE_CATALOG_ITEMS: readonly ProbeCatalogItem[] = [
  { id: "wifi", labels: { en: "Wi-Fi", "zh-TW": "Wi-Fi", es: "Wi-Fi" }, category: "built-in" },
  { id: "bluetooth", labels: { en: "Bluetooth", "zh-TW": "藍牙", es: "Bluetooth" }, category: "built-in" },
  { id: "mobile-data", labels: { en: "Mobile Data", "zh-TW": "行動數據", es: "Datos móviles" }, category: "built-in" },
  { id: "quick-share", labels: { en: "Quick Share", "zh-TW": "Quick Share", es: "Quick Share" }, category: "built-in" },
  { id: "shazam", labels: { en: "Shazam", "zh-TW": "Shazam", es: "Shazam" }, category: "custom" },
  { id: "flashlight", labels: { en: "Flashlight", "zh-TW": "手電筒", es: "Linterna" }, category: "built-in" },
  { id: "location", labels: { en: "Location", "zh-TW": "位置資訊", es: "Ubicación" }, category: "built-in" },
  { id: "flight-mode", labels: { en: "Flight mode", "zh-TW": "飛航模式", es: "Modo avión" }, category: "built-in" },
  { id: "hotspot", labels: { en: "Mobile Hotspot", "zh-TW": "行動無線基地台", es: "Zona Wi-Fi móvil" }, category: "built-in" },
  { id: "nfc", labels: { en: "NFC", "zh-TW": "NFC", es: "NFC" }, category: "built-in" },
  { id: "auto-rotate", labels: { en: "Auto rotate", "zh-TW": "自動旋轉", es: "Giro automático" }, category: "built-in" },
  { id: "power-saving", labels: { en: "Power saving", "zh-TW": "省電模式", es: "Ahorro de energía" }, category: "built-in" },
];

export function isValidHexColor(value: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(value.trim());
}

export function normalizeHexInput(value: string): string {
  const cleaned = value.toUpperCase().replace(/[^#0-9A-F]/g, "");
  if (!cleaned) {
    return "#";
  }
  const withoutHashes = cleaned.replace(/#/g, "").slice(0, 6);
  return `#${withoutHashes}`;
}
