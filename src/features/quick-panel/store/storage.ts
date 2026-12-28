import { useMMKVString } from "react-native-mmkv";
import {
  defaultCombinedButtonImageIntensity,
  type ButtonCustomizeSettings,
} from "../model/button-customize-settings";
import {
  normalizeSnapSensitivity,
  type SnapSensitivity,
} from "../model/snap-sensitivity";
import type { AdvancedTarget } from "../model/types";
import {
  parseCalibrations,
  type SavedCalibrations,
} from "./persistence/calibration-codecs";
import {
  parseButtonCustomizeSettings,
  parsePercentage,
} from "./persistence/customize-settings-codec";
import {
  applyDevStorageFixture,
  confirmLegacyResetAndInitializeV2 as confirmLegacyResetAndInitializeV2Impl,
  inspectAndPrepareStartupStorage as inspectAndPrepareStartupStorageImpl,
  inspectDevStorageDiagnostics,
  readStorageBoundaryRecord,
  resetStorageRuntimeForTests,
  type StartupStorageResolution,
  type StorageBoundaryOrigin,
  type StorageBoundaryState,
  type StorageDiagnosticsSnapshot,
  type StorageV2BoundaryRecord,
} from "./persistence/startup-reset-boundary";
import {
  LEGACY_STORAGE_ID,
  STORAGE_V2_ID,
  buttonCustomizeSettingsKey,
  calibrationsKey,
  combinedButtonImageIntensityKey,
  declinedPlayUpdateKey,
  getV2Storage,
  lastExportedAdvancedTargetKey,
  lastExportedModeKey,
  lastImageDiskCacheClearAtKey,
  pendingPlayUpdateKey,
  releaseAnnouncementKey,
  seenHelpKey,
  snapSensitivityKey,
  storageBoundaryKey,
} from "./persistence/storage-instance";

export {
  isSupportedLanguage,
  supportedLanguages,
  type SupportedLanguage,
} from "../../../../i18next/languages";
export {
  defaultButtonCustomizeSettings,
  defaultCombinedButtonImageIntensity,
  type ButtonCustomizeSettings,
} from "../model/button-customize-settings";
export {
  LEGACY_STORAGE_ID,
  STORAGE_V2_ID,
  applyDevStorageFixture,
  inspectDevStorageDiagnostics,
  readStorageBoundaryRecord,
  resetStorageRuntimeForTests,
  storageBoundaryKey,
};

export function inspectAndPrepareStartupStorage(
  now?: number,
): StartupStorageResolution {
  return inspectAndPrepareStartupStorageImpl(now);
}

export function confirmLegacyResetAndInitializeV2(
  now?: number,
): StartupStorageResolution {
  return confirmLegacyResetAndInitializeV2Impl(now);
}
export type {
  SavedCalibrations,
  StartupStorageResolution,
  StorageBoundaryOrigin,
  StorageBoundaryState,
  StorageDiagnosticsSnapshot,
  StorageV2BoundaryRecord,
};

export const activeReleaseAnnouncementId =
  "v2.0-guided-revamp-announcement";

export const helpEntryIds = [
  "select-mode",
  "calibration-outer",
  "advanced-calibration-panel-alignment",
  "advanced-calibration-panel-review",
  "customize-image-placement",
] as const;
export type HelpEntryId = (typeof helpEntryIds)[number];

type SavedSeenHelp = Partial<Record<HelpEntryId, true>>;

export function getDefaultPreselectedTarget(
  savedTarget: AdvancedTarget | null = loadLastExportedAdvancedTarget(),
): AdvancedTarget {
  return savedTarget ?? "controls";
}

export function loadCalibrations(): SavedCalibrations {
  return (
    parseCalibrations(getV2Storage().getString(calibrationsKey)) ?? {
      default: null,
      advancedControls: null,
      advancedButtons: null,
      advancedCombined: null,
    }
  );
}

export function saveTargetCalibrations(targets: Omit<SavedCalibrations, "default">) {
  saveCalibrations({ default: loadCalibrations().default, ...targets });
}

export function saveCalibrations(calibrations: SavedCalibrations) {
  getV2Storage().set(calibrationsKey, JSON.stringify(calibrations));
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
  const saved = Number(getV2Storage().getString(combinedButtonImageIntensityKey));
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

export function useSnapSensitivityPreference(): {
  snapSensitivity: SnapSensitivity;
  setSnapSensitivity: (value: SnapSensitivity) => void;
} {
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

type StoredMode = "default" | "advanced";

export function loadLastExportedMode(): StoredMode | null {
  const savedMode = getV2Storage().getString(lastExportedModeKey);
  return isStoredMode(savedMode) ? savedMode : null;
}

export function saveLastExportedMode(mode: StoredMode) {
  getV2Storage().set(lastExportedModeKey, mode);
}

export function loadLastExportedAdvancedTarget(): AdvancedTarget | null {
  const savedTarget = getV2Storage().getString(lastExportedAdvancedTargetKey);
  return isAdvancedTarget(savedTarget) ? savedTarget : null;
}

export function saveLastExportedAdvancedTarget(target: AdvancedTarget) {
  getV2Storage().set(lastExportedAdvancedTargetKey, target);
}

export function loadAcknowledgedReleaseAnnouncement(): string | null {
  return getV2Storage().getString(releaseAnnouncementKey) ?? null;
}

export function acknowledgeReleaseAnnouncement(id: string) {
  getV2Storage().set(releaseAnnouncementKey, id);
}

export function usePlayUpdatePreferences() {
  const v2Storage = getV2Storage();
  const [declinedVersion, setDeclinedVersion] = useMMKVString(declinedPlayUpdateKey, v2Storage);
  const [announcement] = useMMKVString(releaseAnnouncementKey, v2Storage);
  return {
    declinedVersion,
    setDeclinedVersion,
    announcementAcknowledged: announcement === activeReleaseAnnouncementId,
  };
}

export function savePendingPlayUpdate(version: number) {
  if (Number.isSafeInteger(version) && version > 0) {
    getV2Storage().set(pendingPlayUpdateKey, String(version));
  }
}

export function clearPendingPlayUpdate() {
  getV2Storage().remove(pendingPlayUpdateKey);
}

export function hasCompletedPlayUpdate(installedVersion: string | null): boolean {
  const target = getV2Storage().getString(pendingPlayUpdateKey);
  if (!target || !installedVersion || !/^\d+$/.test(target) || !/^\d+$/.test(installedVersion)) {
    return false;
  }
  const expected = Number(target);
  const installed = Number(installedVersion);
  return (
    Number.isSafeInteger(expected) &&
    expected > 0 &&
    Number.isSafeInteger(installed) &&
    installed >= expected
  );
}

export function loadSeenHelp(): SavedSeenHelp {
  return parseSeenHelp(getV2Storage().getString(seenHelpKey));
}

export function hasSeenHelp(helpId: HelpEntryId): boolean {
  return loadSeenHelp()[helpId] === true;
}

export function useHasSeenHelp(
  helpId: HelpEntryId | null | undefined,
): boolean {
  const [seenHelpValue] = useMMKVString(seenHelpKey, getV2Storage());
  if (!helpId) {
    return false;
  }
  return parseSeenHelp(seenHelpValue)[helpId] === true;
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

function isStoredMode(value: unknown): value is StoredMode {
  return value === "default" || value === "advanced";
}

function isAdvancedTarget(value: unknown): value is AdvancedTarget {
  return value === "controls" || value === "buttons" || value === "combined";
}
