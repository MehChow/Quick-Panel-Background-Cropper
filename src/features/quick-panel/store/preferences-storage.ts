import { useMMKVString } from "react-native-mmkv";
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
import {
  buttonCustomizeSettingsKey,
  combinedButtonImageIntensityKey,
  getV2Storage,
  lastImageDiskCacheClearAtKey,
  seenHelpKey,
  snapSensitivityKey,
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
