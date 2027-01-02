import { activeReleaseAnnouncementId } from "@/features/quick-panel/release/ReleaseAnnouncementContent";
import {
  getDefaultPreselectedTarget,
  loadCalibrations,
  loadLastExportedAdvancedTarget,
  loadLastExportedMode,
  saveCalibrations,
  saveLastExportedAdvancedTarget,
  saveLastExportedMode,
} from "@/features/quick-panel/store/calibration-storage";
import {
  acknowledgeReleaseAnnouncement,
  hasCompletedPlayUpdate,
  loadAcknowledgedReleaseAnnouncement,
} from "@/features/quick-panel/store/launch-storage";
import {
  hasSeenHelp,
  loadButtonCustomizeSettings,
  loadCombinedButtonImageIntensity,
  loadLastImageDiskCacheClearAt,
  loadSnapSensitivity,
  saveSnapSensitivity,
} from "@/features/quick-panel/store/preferences-storage";
import {
  LEGACY_STORAGE_ID,
  STORAGE_V2_ID,
  inspectAndPrepareStartupStorage,
  readStorageBoundaryRecord,
  resetStorageRuntimeForTests,
  storageBoundaryKey,
} from "@/features/quick-panel/store/startup-storage";
import {
  defaultButtonCustomizeSettings,
  defaultCombinedButtonImageIntensity,
} from "@/features/quick-panel/model/button-customize-settings";
import type { MockMmkvFaults } from "../../../../../jest.setup";
import {
  freshUncalibratedTargets,
  legacyFull1xMmkvSnapshot,
  legacyPreferencesOnly1xMmkvSnapshot,
  legacyRetiredKeysOnly1xMmkvSnapshot,
  legacyUnrecognizedKeyMmkvSnapshot,
  reusedThreeTargetCalibrations,
} from "../../../../../test-fixtures/qpbc-baseline-fixtures";

interface MmkvTestGlobals {
  __mmkvInstances?: Map<string, Map<string, boolean | number | string>>;
  __mmkvExistingIds?: Set<string>;
  __mmkvFaults?: MockMmkvFaults;
}

function getMmkvGlobals(): MmkvTestGlobals {
  return globalThis as typeof globalThis & MmkvTestGlobals;
}

function seedInstance(
  id: string,
  entries: Readonly<Record<string, boolean | number | string>>,
): Map<string, boolean | number | string> {
  const globals = getMmkvGlobals();
  let map = globals.__mmkvInstances?.get(id);
  if (!map) {
    map = new Map();
    globals.__mmkvInstances?.set(id, map);
  }
  map.clear();
  for (const [key, value] of Object.entries(entries)) {
    map.set(key, value);
  }
  globals.__mmkvExistingIds?.add(id);
  return map;
}

describe("startup 1.x to 2.x reset boundary", () => {
  beforeEach(() => {
    resetStorageRuntimeForTests();
  });

  it("initializes a clean empty install into a fresh 2.x store starting at Controls only without warning", () => {
    const result = inspectAndPrepareStartupStorage(1766700000000);

    expect(result).toEqual({ status: "ready", origin: "clean-install" });
    expect(readStorageBoundaryRecord()).toEqual({
      schemaVersion: 2,
      state: "ready",
      legacyResetOrigin: "clean-install",
      updatedAt: 1766700000000,
    });
    expect(getMmkvGlobals().__mmkvExistingIds?.has(LEGACY_STORAGE_ID)).toBe(false);
    expect(loadCalibrations()).toEqual(freshUncalibratedTargets);
    expect(loadLastExportedMode()).toBeNull();
    expect(loadLastExportedAdvancedTarget()).toBeNull();
    expect(getDefaultPreselectedTarget()).toBe("controls");
  });

  it.each([
    ["full 1.x snapshot", legacyFull1xMmkvSnapshot],
    ["preference-only 1.x snapshot", legacyPreferencesOnly1xMmkvSnapshot],
    ["retired-keys-only 1.x snapshot", legacyRetiredKeysOnly1xMmkvSnapshot],
    ["unrecognized-key 1.x snapshot", legacyUnrecognizedKeyMmkvSnapshot],
    ["announcement-only 1.x key", { "quick-panel.acknowledged-release-announcement": activeReleaseAnnouncementId }],
    ["play-update-only 1.x key", { "quick-panel.pending-play-update": "30000051" }],
    ["cache-timestamp-only 1.x key", { "quick-panel.last-image-disk-cache-clear-at": "1766640000000" }],
  ])(
    "automatically cleans up %s without importing 1.x values",
    (_label, snapshot) => {
      const legacyMap = seedInstance(LEGACY_STORAGE_ID, snapshot);
      expect(inspectAndPrepareStartupStorage(1766700000000)).toEqual({
        status: "ready",
        origin: "legacy-reset",
      });
      expect(legacyMap.size).toBe(0);
      expect(loadAcknowledgedReleaseAnnouncement()).toBeNull();
      expect(loadCalibrations()).toEqual(freshUncalibratedTargets);
    },
  );

  it("clears only the legacy quick-panel MMKV instance at startup while preserving other stores", () => {
    const legacyMap = seedInstance(LEGACY_STORAGE_ID, {
      ...legacyFull1xMmkvSnapshot,
      ...legacyRetiredKeysOnly1xMmkvSnapshot,
      ...legacyUnrecognizedKeyMmkvSnapshot,
    });
    const otherStore = seedInstance("other-unrelated-store", {
      token: "keep-me",
      flag: true,
    });

    expect(inspectAndPrepareStartupStorage(1766700001000)).toEqual({ status: "ready", origin: "legacy-reset" });
    expect(legacyMap.size).toBe(0);
    expect(getMmkvGlobals().__mmkvExistingIds?.has(LEGACY_STORAGE_ID)).toBe(false);
    expect(Object.fromEntries(otherStore.entries())).toEqual({
      token: "keep-me",
      flag: true,
    });
    expect(getMmkvGlobals().__mmkvExistingIds?.has("other-unrelated-store")).toBe(true);

    // Every legacy key class is gone from the fresh 2.x store
    expect(loadCalibrations()).toEqual(freshUncalibratedTargets);
    expect(loadButtonCustomizeSettings()).toEqual(defaultButtonCustomizeSettings);
    expect(loadCombinedButtonImageIntensity()).toBe(defaultCombinedButtonImageIntensity);
    expect(loadSnapSensitivity()).toBe("balanced");
    expect(loadLastExportedMode()).toBeNull();
    expect(loadLastExportedAdvancedTarget()).toBeNull();
    expect(getDefaultPreselectedTarget()).toBe("controls");
    expect(hasSeenHelp("select-mode")).toBe(false);
    expect(loadAcknowledgedReleaseAnnouncement()).toBeNull();
    expect(hasCompletedPlayUpdate("30000051")).toBe(false);
    expect(loadLastImageDiskCacheClearAt()).toBeNull();
  });

  it.each([1, 2])("recovers when boundary write %i fails during upgrade", (failure) => {
    const legacy = seedInstance(LEGACY_STORAGE_ID, legacyPreferencesOnly1xMmkvSnapshot);
    const faults = getMmkvGlobals().__mmkvFaults!;
    let writes = 0;
    faults.setError = {
      [STORAGE_V2_ID]: () => ++writes === failure ? new Error("disk full") : null,
    };

    expect(inspectAndPrepareStartupStorage().status).toBe("cleanup-failed");
    if (failure === 1) {
      expect(Object.fromEntries(legacy)).toEqual(legacyPreferencesOnly1xMmkvSnapshot);
    } else {
      expect(legacy.size).toBe(0);
      expect(readStorageBoundaryRecord()?.state).toBe("reset-authorized");
    }

    delete faults.setError;
    resetStorageRuntimeForTests();
    expect(inspectAndPrepareStartupStorage()).toEqual({
      status: "ready",
      origin: "legacy-reset",
    });
    expect(legacy.size).toBe(0);
  });

  it("records durable progress before clearing so interrupted or failed cleanup resumes idempotently", () => {
    const legacyMap = seedInstance(LEGACY_STORAGE_ID, legacyFull1xMmkvSnapshot);
    const faults = getMmkvGlobals().__mmkvFaults!;
    faults.clearAllError = {
      [LEGACY_STORAGE_ID]: new Error("disk full during legacy clear"),
    };

    const failed = inspectAndPrepareStartupStorage(1766700002000);

    expect(failed.status).toBe("cleanup-failed");
    expect(readStorageBoundaryRecord()).toEqual({
      schemaVersion: 2,
      state: "reset-authorized",
      legacyResetOrigin: "legacy-reset",
      updatedAt: 1766700002000,
    });
    expect(legacyMap.size).toBeGreaterThan(0);

    // Still failing on retry keeps app blocked
    const stillFailed = inspectAndPrepareStartupStorage(1766700003000);
    expect(stillFailed.status).toBe("cleanup-failed");

    // Once fault clears (simulating relaunch after crash/retry), resumes idempotently without re-prompting
    delete faults.clearAllError;
    resetStorageRuntimeForTests();
    const resumed = inspectAndPrepareStartupStorage(1766700004000);

    expect(resumed).toEqual({ status: "ready", origin: "legacy-reset" });
    expect(legacyMap.size).toBe(0);
    expect(getMmkvGlobals().__mmkvExistingIds?.has(LEGACY_STORAGE_ID)).toBe(false);
    expect(readStorageBoundaryRecord()).toEqual({
      schemaVersion: 2,
      state: "ready",
      legacyResetOrigin: "legacy-reset",
      updatedAt: 1766700004000,
    });
  });

  it("fails safely if legacy keys persist or deleteMMKV fails, then succeeds on retry", () => {
    const legacyMap = seedInstance(LEGACY_STORAGE_ID, legacyPreferencesOnly1xMmkvSnapshot);
    const faults = getMmkvGlobals().__mmkvFaults!;
    faults.skipClearForIds = new Set([LEGACY_STORAGE_ID]);

    const firstAttempt = inspectAndPrepareStartupStorage(1766700005000);
    expect(firstAttempt.status).toBe("cleanup-failed");
    expect(legacyMap.size).toBeGreaterThan(0);

    delete faults.skipClearForIds;
    faults.deleteReturnsFalse = new Set([LEGACY_STORAGE_ID]);
    const secondAttempt = inspectAndPrepareStartupStorage(1766700006000);
    expect(secondAttempt.status).toBe("cleanup-failed");

    delete faults.deleteReturnsFalse;
    const thirdAttempt = inspectAndPrepareStartupStorage(1766700007000);
    expect(thirdAttempt).toEqual({ status: "ready", origin: "legacy-reset" });
    expect(legacyMap.size).toBe(0);
  });

  it("never infers a fresh install from corrupted, unknown-version, missing-boundary, or unreadable storage", () => {
    // 1. Corrupted boundary JSON
    const v2Map = seedInstance(STORAGE_V2_ID, {
      [storageBoundaryKey]: "{malformed",
      "quick-panel.calibrations": JSON.stringify(reusedThreeTargetCalibrations),
    });
    expect(inspectAndPrepareStartupStorage().status).toBe("unreadable");
    expect(v2Map.has("quick-panel.calibrations")).toBe(true);

    // 2. Unsupported future schemaVersion
    seedInstance(STORAGE_V2_ID, {
      [storageBoundaryKey]: JSON.stringify({
        schemaVersion: 99,
        state: "ready",
        legacyResetOrigin: "clean-install",
        updatedAt: 1,
      }),
    });
    expect(inspectAndPrepareStartupStorage().status).toBe("unreadable");

    // 3. 2.x keys present without boundary marker
    seedInstance(STORAGE_V2_ID, {
      "quick-panel.snap-sensitivity": "strong",
    });
    expect(inspectAndPrepareStartupStorage().status).toBe("unreadable");

    // 4. Legacy read throws
    getMmkvGlobals().__mmkvInstances?.get(STORAGE_V2_ID)?.clear();
    getMmkvGlobals().__mmkvExistingIds?.delete(STORAGE_V2_ID);
    seedInstance(LEGACY_STORAGE_ID, legacyPreferencesOnly1xMmkvSnapshot);
    resetStorageRuntimeForTests();
    getMmkvGlobals().__mmkvFaults!.getAllKeysError = {
      [LEGACY_STORAGE_ID]: new Error("I/O read error"),
    };
    expect(inspectAndPrepareStartupStorage().status).toBe("unreadable");
    expect(getMmkvGlobals().__mmkvExistingIds?.has(STORAGE_V2_ID)).toBe(false);
  });

  it("preserves an initialized 2.x store across relaunches, 2.x upgrades, and restored legacy records", () => {
    expect(inspectAndPrepareStartupStorage(1766700010000)).toEqual({
      status: "ready",
      origin: "clean-install",
    });

    saveCalibrations(reusedThreeTargetCalibrations);
    saveSnapSensitivity("strong");
    saveLastExportedMode("advanced");
    saveLastExportedAdvancedTarget("buttons");
    acknowledgeReleaseAnnouncement(activeReleaseAnnouncementId);

    // Simulate OS backup restoring old legacy quick-panel file alongside initialized 2.x store
    const restoredLegacy = seedInstance(LEGACY_STORAGE_ID, {
      "quick-panel.snap-sensitivity": "low",
      "quick-panel.last-exported-advanced-target": "combined",
    });

    resetStorageRuntimeForTests();
    const relaunch = inspectAndPrepareStartupStorage(1766700020000);
    expect(relaunch).toEqual({ status: "ready", origin: "clean-install" });

    // Starting again is a safe no-op and never erases 2.x data
    expect(inspectAndPrepareStartupStorage(1766700030000)).toEqual({
      status: "ready",
      origin: "clean-install",
    });

    expect(loadCalibrations()).toEqual(reusedThreeTargetCalibrations);
    expect(loadSnapSensitivity()).toBe("strong");
    expect(loadLastExportedMode()).toBe("advanced");
    expect(loadLastExportedAdvancedTarget()).toBe("buttons");
    expect(loadAcknowledgedReleaseAnnouncement()).toBe(activeReleaseAnnouncementId);
    expect(restoredLegacy.size).toBe(2);
  });

  it("cleans up safely when a device backup restores only legacy 1.x records without a 2.x store", () => {
    seedInstance(LEGACY_STORAGE_ID, legacyFull1xMmkvSnapshot);
    expect(inspectAndPrepareStartupStorage()).toEqual({
      status: "ready",
      origin: "legacy-reset",
    });
  });

  it("shadows checkContentChanged/trim and disposes the legacy MMKV handle before native removal", () => {
    const mmkvModule = jest.requireMock("react-native-mmkv") as {
      createMMKV: (config?: { id?: string }) => Record<string, unknown>;
    };
    const realCreateMMKV = mmkvModule.createMMKV;
    let capturedLegacyHandle: Record<string, unknown> | null = null;
    const disposeMock = jest.fn();
    const originalCheck = jest.fn();
    const originalTrim = jest.fn();

    mmkvModule.createMMKV = (config?: { id?: string }) => {
      const handle = realCreateMMKV(config);
      if (config?.id === LEGACY_STORAGE_ID) {
        Object.assign(handle, {
          checkContentChanged: originalCheck,
          dispose: disposeMock,
          trim: originalTrim,
        });
        capturedLegacyHandle = handle;
      }
      return handle;
    };

    try {
      seedInstance(LEGACY_STORAGE_ID, { "quick-panel.snap-sensitivity": "strong" });
      expect(inspectAndPrepareStartupStorage(1766700040000)).toEqual({
        status: "ready",
        origin: "legacy-reset",
      });
      expect(capturedLegacyHandle).not.toBeNull();
      expect(disposeMock).toHaveBeenCalledTimes(1);

      // clearAndVerifyLegacyStorage trims once before deleting; afterwards,
      // late AppState ("active") / memoryWarning listeners holding a WeakRef to the
      // deleted handle must hit the shadowed no-ops rather than the native C++ methods.
      expect(originalTrim).toHaveBeenCalledTimes(1);
      originalCheck.mockClear();
      originalTrim.mockClear();
      const handle = capturedLegacyHandle as unknown as {
        checkContentChanged: () => void;
        trim: () => void;
      };
      handle.checkContentChanged();
      handle.trim();
      expect(originalCheck).not.toHaveBeenCalled();
      expect(originalTrim).not.toHaveBeenCalled();
    } finally {
      mmkvModule.createMMKV = realCreateMMKV;
    }
  });
});
