import {
  normalizeThemePreference,
  type ThemePreference,
} from "@/theme";
import { useMMKVString } from "react-native-mmkv";
import {
  normalizeLanguagePreference,
  type LanguagePreference,
} from "../../../../i18next/languages";
import {
  defaultCombinedButtonImageIntensity,
  type ButtonCustomizeSettings,
} from "../model/button-customize-settings";
import {
  normalizeSnapSensitivity,
  type SnapSensitivity,
} from "../model/snap-sensitivity";
import {
  parseButtonCustomizeSettings,
  parsePercentage,
} from "./persistence/customize-settings-codec";
import { parseBoundaryRecord } from "./persistence/startup-reset-boundary";
import {
  buttonCustomizeSettingsKey,
  combinedButtonImageIntensityKey,
  getV2Storage,
  hasStorageInstance,
  languagePreferenceKey,
  lastImageDiskCacheClearAtKey,
  seenHelpKey,
  snapSensitivityKey,
  STORAGE_V2_ID,
  storageBoundaryKey,
  themePreferenceKey,
} from "./persistence/storage-instance";

export type { ButtonCustomizeSettings };

export const helpEntryIds = [
  "select-mode",
  "calibration-outer",
  "advanced-calibration-panel-alignment",
  "advanced-calibration-panel-review",
  "customize-image-placement",
] as const;
export type HelpEntryId = (typeof helpEntryIds)[number];

type SavedSeenHelp = Partial<Record<HelpEntryId, true>>;

export interface SnapSensitivityPreference {
  snapSensitivity: SnapSensitivity;
  setSnapSensitivity: (value: SnapSensitivity) => void;
}

export function loadButtonCustomizeSettings(): ButtonCustomizeSettings {
  return parseButtonCustomizeSettings(
    getV2Storage().getString(buttonCustomizeSettingsKey),
  );
}

export function saveButtonCustomizeSettings(settings: ButtonCustomizeSettings) {
  getV2Storage().set(buttonCustomizeSettingsKey, JSON.stringify(settings));
}

export function loadCombinedButtonImageIntensity(): number {
  const saved = Number(
    getV2Storage().getString(combinedButtonImageIntensityKey),
  );
  return parsePercentage(
    Number.isFinite(saved) ? saved : undefined,
    defaultCombinedButtonImageIntensity,
  );
}

export function saveCombinedButtonImageIntensity(value: number) {
  getV2Storage().set(combinedButtonImageIntensityKey, String(value));
}

export function loadSnapSensitivity(): SnapSensitivity {
  return normalizeSnapSensitivity(getV2Storage().getString(snapSensitivityKey));
}

export function saveSnapSensitivity(value: SnapSensitivity) {
  getV2Storage().set(snapSensitivityKey, value);
}

export function useSnapSensitivityPreference(): SnapSensitivityPreference {
  const [savedValue, setSavedValue] = useMMKVString(
    snapSensitivityKey,
    getV2Storage(),
  );
  const snapSensitivity = normalizeSnapSensitivity(savedValue);
  const setSnapSensitivity = (value: SnapSensitivity) => {
    setSavedValue(value);
  };

  return { snapSensitivity, setSnapSensitivity };
}

function readV2StringIfReady(key: string): string | undefined {
  try {
    if (!hasStorageInstance(STORAGE_V2_ID)) {
      return undefined;
    }
    const v2 = getV2Storage();
    const boundary = parseBoundaryRecord(v2.getString(storageBoundaryKey));
    if (!boundary.ok || boundary.record?.state !== "ready") {
      return undefined;
    }
    return v2.getString(key);
  } catch {
    return undefined;
  }
}

export function loadThemePreference(): ThemePreference {
  return normalizeThemePreference(getV2Storage().getString(themePreferenceKey));
}

export function loadThemePreferenceIfReady(): ThemePreference {
  return normalizeThemePreference(readV2StringIfReady(themePreferenceKey));
}

export function saveThemePreference(value: ThemePreference) {
  getV2Storage().set(themePreferenceKey, value);
}

export function loadLanguagePreference(): LanguagePreference {
  return normalizeLanguagePreference(
    getV2Storage().getString(languagePreferenceKey),
  );
}

export function loadLanguagePreferenceIfReady(): LanguagePreference {
  return normalizeLanguagePreference(readV2StringIfReady(languagePreferenceKey));
}

export function saveLanguagePreference(value: LanguagePreference) {
  getV2Storage().set(languagePreferenceKey, value);
}

export function loadLastImageDiskCacheClearAt(): number | null {
  const value = Number(getV2Storage().getString(lastImageDiskCacheClearAtKey));
  return Number.isFinite(value) && value >= 0 ? value : null;
}

export function saveLastImageDiskCacheClearAt(timestamp: number) {
  getV2Storage().set(lastImageDiskCacheClearAtKey, String(timestamp));
}

export function loadSeenHelp(): SavedSeenHelp {
  return parseSeenHelp(getV2Storage().getString(seenHelpKey));
}

export function hasSeenHelp(helpId: HelpEntryId): boolean {
  return loadSeenHelp()[helpId] === true;
}

export function markHelpSeen(helpId: HelpEntryId) {
  getV2Storage().set(
    seenHelpKey,
    JSON.stringify({
      ...loadSeenHelp(),
      [helpId]: true,
    }),
  );
}

function parseSeenHelp(value: string | undefined): SavedSeenHelp {
  try {
    const parsed = value ? (JSON.parse(value) as Record<string, unknown>) : {};
    return helpEntryIds.reduce<SavedSeenHelp>((result, helpId) => {
      if (parsed[helpId] === true) {
        result[helpId] = true;
      }
      return result;
    }, {});
  } catch {
    return {};
  }
}
