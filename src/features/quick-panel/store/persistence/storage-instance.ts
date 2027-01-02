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
export const themePreferenceKey = "quick-panel.theme-preference";
export const languagePreferenceKey = "quick-panel.language-preference";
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

function detachDisposedStorageHandle(instance: MMKV | null): void {
  if (!instance) {
    return;
  }
  // react-native-mmkv registers AppState ("active" -> checkContentChanged) and
  // memoryWarning (-> trim) listeners via WeakRef. Shadow both before disposing
  // and removing the native MMKV storage so late events before GC cannot touch
  // a freed C++ MMKV* or a disposed Nitro HybridObject.
  try {
    Object.defineProperty(instance, "checkContentChanged", {
      configurable: true,
      value: () => {},
    });
    Object.defineProperty(instance, "trim", {
      configurable: true,
      value: () => {},
    });
  } catch {
    // Ignore non-extensible handles in test environments.
  }
  if (typeof instance.dispose === "function") {
    try {
      instance.dispose();
    } catch {
      // Ignore if already disposed by Nitro runtime.
    }
  }
}

export function deleteLegacyStorageInstance(): boolean {
  detachDisposedStorageHandle(legacyStorageInstance);
  legacyStorageInstance = null;
  return deleteMMKV(LEGACY_STORAGE_ID);
}

export function deleteStorageInstanceById(id: string): boolean {
  if (id === LEGACY_STORAGE_ID) {
    detachDisposedStorageHandle(legacyStorageInstance);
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
