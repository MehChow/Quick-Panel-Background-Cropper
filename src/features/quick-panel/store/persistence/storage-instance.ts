import {
  createMMKV,
  deleteMMKV,
  existsMMKV,
  type MMKV,
} from "react-native-mmkv";

export const LEGACY_STORAGE_ID = "quick-panel";
export const STORAGE_V2_ID = "quick-panel-v2";
export const DEV_OTHER_STORE_ID = "qpbc-other-store-probe";

export const storageBoundaryKey = "quick-panel.v2.schema";
export const calibrationsKey = "quick-panel.calibrations";
export const buttonCustomizeSettingsKey = "quick-panel.button-customize-settings";
export const lastExportedModeKey = "quick-panel.last-exported-mode";
export const lastExportedAdvancedTargetKey =
  "quick-panel.last-exported-advanced-target";
export const seenHelpKey = "quick-panel.seen-help";
export const releaseAnnouncementKey = "quick-panel.acknowledged-release-announcement";
export const declinedPlayUpdateKey = "quick-panel.declined-play-update";
export const pendingPlayUpdateKey = "quick-panel.pending-play-update";
export const combinedButtonImageIntensityKey =
  "quick-panel.combined-button-image-intensity";
export const snapSensitivityKey = "quick-panel.snap-sensitivity";
export const lastImageDiskCacheClearAtKey =
  "quick-panel.last-image-disk-cache-clear-at";

let v2StorageInstance: MMKV | null = null;
let legacyStorageInstance: MMKV | null = null;

export function hasStorageInstance(id: string): boolean {
  return existsMMKV(id);
}

export function getV2Storage(): MMKV {
  if (!v2StorageInstance) {
    v2StorageInstance = createMMKV({ id: STORAGE_V2_ID });
  }
  return v2StorageInstance;
}

export function getLegacyStorage(): MMKV {
  if (!legacyStorageInstance) {
    legacyStorageInstance = createMMKV({ id: LEGACY_STORAGE_ID });
  }
  return legacyStorageInstance;
}

export function deleteLegacyStorageInstance(): boolean {
  legacyStorageInstance = null;
  return deleteMMKV(LEGACY_STORAGE_ID);
}

export function deleteStorageInstanceById(id: string): boolean {
  if (id === LEGACY_STORAGE_ID) {
    legacyStorageInstance = null;
  }
  if (id === STORAGE_V2_ID) {
    v2StorageInstance = null;
  }
  return deleteMMKV(id);
}

export function openNamedStorageInstance(id: string): MMKV {
  if (id === STORAGE_V2_ID) {
    return getV2Storage();
  }
  if (id === LEGACY_STORAGE_ID) {
    return getLegacyStorage();
  }
  return createMMKV({ id });
}

export function resetCachedStorageHandles(): void {
  v2StorageInstance = null;
  legacyStorageInstance = null;
}
