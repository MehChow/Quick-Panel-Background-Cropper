import {
  DEV_OTHER_STORE_ID,
  LEGACY_STORAGE_ID,
  STORAGE_V2_ID,
  deleteLegacyStorageInstance,
  deleteStorageInstanceById,
  getLegacyStorage,
  getV2Storage,
  hasStorageInstance,
  openNamedStorageInstance,
  resetCachedStorageHandles,
  storageBoundaryKey,
} from "./storage-instance";

export type StorageBoundaryOrigin = "clean-install" | "legacy-reset";
export type StorageBoundaryState = "reset-authorized" | "ready";

export interface StorageV2BoundaryRecord {
  schemaVersion: 2;
  state: StorageBoundaryState;
  legacyResetOrigin: StorageBoundaryOrigin;
  updatedAt: number;
}

export type StartupStorageResolution =
  | { status: "ready"; origin: StorageBoundaryOrigin }
  | { status: "legacy-consent-required"; legacyKeyCount: number }
  | { status: "cleanup-failed"; message: string }
  | { status: "unreadable"; message: string };

export interface StorageDiagnosticsSnapshot {
  legacyExists: boolean;
  legacyKeys: string[];
  v2Exists: boolean;
  v2Keys: string[];
  v2BoundaryRaw: string | null;
  otherStoreExists: boolean;
  otherStoreKeys: string[];
}

type BoundaryParseResult =
  | { ok: true; record: StorageV2BoundaryRecord | null }
  | { ok: false; error: string };

function formatError(error: unknown, fallback: string): string {
  return error instanceof Error && error.message.trim()
    ? error.message
    : fallback;
}

export function parseBoundaryRecord(
  raw: string | undefined,
): BoundaryParseResult {
  if (raw === undefined) {
    return { ok: true, record: null };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<StorageV2BoundaryRecord> | null;
    if (!parsed || typeof parsed !== "object") {
      return { ok: false, error: "Invalid 2.x storage schema boundary record." };
    }
    const validVersion = parsed.schemaVersion === 2;
    const validState =
      parsed.state === "reset-authorized" || parsed.state === "ready";
    const validOrigin =
      parsed.legacyResetOrigin === "clean-install" ||
      parsed.legacyResetOrigin === "legacy-reset";
    const validTimestamp =
      typeof parsed.updatedAt === "number" && Number.isFinite(parsed.updatedAt);

    if (!validVersion || !validState || !validOrigin || !validTimestamp) {
      return {
        ok: false,
        error: "Unsupported or corrupted 2.x storage schema boundary record.",
      };
    }
    return {
      ok: true,
      record: {
        schemaVersion: 2,
        state: parsed.state as StorageBoundaryState,
        legacyResetOrigin: parsed.legacyResetOrigin as StorageBoundaryOrigin,
        updatedAt: parsed.updatedAt as number,
      },
    };
  } catch (error) {
    return {
      ok: false,
      error: formatError(error, "Malformed 2.x storage schema boundary JSON."),
    };
  }
}

function writeAndVerifyBoundaryRecord(
  record: StorageV2BoundaryRecord,
): void {
  const v2 = getV2Storage();
  v2.set(storageBoundaryKey, JSON.stringify(record));
  const verified = parseBoundaryRecord(v2.getString(storageBoundaryKey));
  if (
    !verified.ok ||
    !verified.record ||
    verified.record.state !== record.state ||
    verified.record.legacyResetOrigin !== record.legacyResetOrigin
  ) {
    throw new Error("Could not verify 2.x storage boundary after write.");
  }
}

function readExistingV2Boundary():
  | { ok: true; record: StorageV2BoundaryRecord | null; keyCount: number }
  | { ok: false; message: string } {
  try {
    if (!hasStorageInstance(STORAGE_V2_ID)) {
      return { ok: true, record: null, keyCount: 0 };
    }
    const v2 = getV2Storage();
    const keys = v2.getAllKeys();
    if (!Array.isArray(keys)) {
      return { ok: false, message: "Could not read 2.x storage keys." };
    }
    const parsed = parseBoundaryRecord(v2.getString(storageBoundaryKey));
    if (!parsed.ok) {
      return { ok: false, message: parsed.error };
    }
    return { ok: true, record: parsed.record, keyCount: keys.length };
  } catch (error) {
    return {
      ok: false,
      message: formatError(error, "Could not inspect 2.x storage."),
    };
  }
}

function clearAndVerifyLegacyStorage(): void {
  if (!hasStorageInstance(LEGACY_STORAGE_ID)) {
    return;
  }

  const legacy = getLegacyStorage();
  legacy.clearAll();
  let remaining = legacy.getAllKeys();
  if (!Array.isArray(remaining)) {
    throw new Error("Could not verify legacy storage keys after clear.");
  }
  if (remaining.length > 0) {
    for (const key of remaining) {
      legacy.remove(key);
    }
    remaining = legacy.getAllKeys();
  }
  if (remaining.length > 0) {
    throw new Error(
      `Legacy storage still contained ${remaining.length} key(s) after clear.`,
    );
  }
  legacy.trim();

  const deleted = deleteLegacyStorageInstance();
  if (!deleted && hasStorageInstance(LEGACY_STORAGE_ID)) {
    throw new Error("Could not delete legacy quick-panel MMKV instance.");
  }
  if (hasStorageInstance(LEGACY_STORAGE_ID)) {
    const verifyKeys = getLegacyStorage().getAllKeys();
    if (!Array.isArray(verifyKeys) || verifyKeys.length > 0) {
      throw new Error("Legacy quick-panel storage still holds keys.");
    }
  }
}

function executeAuthorizedLegacyReset(
  now: number,
): StartupStorageResolution {
  const existing = readExistingV2Boundary();
  if (!existing.ok) {
    return { status: "unreadable", message: existing.message };
  }
  if (existing.record?.state === "ready") {
    return { status: "ready", origin: existing.record.legacyResetOrigin };
  }
  if (existing.record?.state !== "reset-authorized") {
    return {
      status: "cleanup-failed",
      message: "Reset authorization boundary is missing.",
    };
  }

  try {
    clearAndVerifyLegacyStorage();
    writeAndVerifyBoundaryRecord({
      schemaVersion: 2,
      state: "ready",
      legacyResetOrigin: "legacy-reset",
      updatedAt: now,
    });
    return { status: "ready", origin: "legacy-reset" };
  } catch (error) {
    return {
      status: "cleanup-failed",
      message: formatError(error, "Could not finish clearing legacy storage."),
    };
  }
}

export function inspectAndPrepareStartupStorage(
  now = Date.now(),
): StartupStorageResolution {
  const v2State = readExistingV2Boundary();
  if (!v2State.ok) {
    return { status: "unreadable", message: v2State.message };
  }
  if (v2State.record?.state === "ready") {
    return { status: "ready", origin: v2State.record.legacyResetOrigin };
  }
  if (v2State.record?.state === "reset-authorized") {
    return executeAuthorizedLegacyReset(now);
  }
  if (v2State.record === null && v2State.keyCount > 0) {
    return {
      status: "unreadable",
      message: "Found 2.x storage records without a valid schema boundary.",
    };
  }

  try {
    if (hasStorageInstance(LEGACY_STORAGE_ID)) {
      const legacyKeys = getLegacyStorage().getAllKeys();
      if (!Array.isArray(legacyKeys)) {
        return {
          status: "unreadable",
          message: "Could not read legacy storage keys.",
        };
      }
      if (legacyKeys.length > 0) {
        return {
          status: "legacy-consent-required",
          legacyKeyCount: legacyKeys.length,
        };
      }
    }
  } catch (error) {
    return {
      status: "unreadable",
      message: formatError(error, "Could not inspect legacy storage."),
    };
  }

  try {
    writeAndVerifyBoundaryRecord({
      schemaVersion: 2,
      state: "ready",
      legacyResetOrigin: "clean-install",
      updatedAt: now,
    });
    return { status: "ready", origin: "clean-install" };
  } catch (error) {
    return {
      status: "unreadable",
      message: formatError(error, "Could not initialize 2.x storage."),
    };
  }
}

export function confirmLegacyResetAndInitializeV2(
  now = Date.now(),
): StartupStorageResolution {
  const v2State = readExistingV2Boundary();
  if (!v2State.ok) {
    return { status: "unreadable", message: v2State.message };
  }
  if (v2State.record?.state === "ready") {
    return { status: "ready", origin: v2State.record.legacyResetOrigin };
  }
  if (v2State.record === null && v2State.keyCount > 0) {
    return {
      status: "unreadable",
      message: "Found 2.x storage records without a valid schema boundary.",
    };
  }

  if (v2State.record === null) {
    try {
      writeAndVerifyBoundaryRecord({
        schemaVersion: 2,
        state: "reset-authorized",
        legacyResetOrigin: "legacy-reset",
        updatedAt: now,
      });
    } catch (error) {
      return {
        status: "cleanup-failed",
        message: formatError(error, "Could not record reset consent."),
      };
    }
  }

  return executeAuthorizedLegacyReset(now);
}

export function readStorageBoundaryRecord(): StorageV2BoundaryRecord | null {
  const v2State = readExistingV2Boundary();
  return v2State.ok ? v2State.record : null;
}

export function inspectDevStorageDiagnostics(): StorageDiagnosticsSnapshot {
  if (!__DEV__) {
    throw new Error("Storage diagnostics are available in development builds only.");
  }
  const legacyExists = hasStorageInstance(LEGACY_STORAGE_ID);
  const legacyKeys = legacyExists ? getLegacyStorage().getAllKeys() : [];
  const v2Exists = hasStorageInstance(STORAGE_V2_ID);
  const v2Keys = v2Exists ? getV2Storage().getAllKeys() : [];
  const v2BoundaryRaw = v2Exists
    ? (getV2Storage().getString(storageBoundaryKey) ?? null)
    : null;
  const otherStoreExists = hasStorageInstance(DEV_OTHER_STORE_ID);
  const otherStoreKeys = otherStoreExists
    ? openNamedStorageInstance(DEV_OTHER_STORE_ID).getAllKeys()
    : [];

  return {
    legacyExists,
    legacyKeys,
    v2Exists,
    v2Keys,
    v2BoundaryRaw,
    otherStoreExists,
    otherStoreKeys,
  };
}

export function applyDevStorageFixture(fixture: {
  legacyEntries?: Readonly<Record<string, boolean | string>>;
  v2Entries?: Readonly<Record<string, boolean | string>>;
  otherStoreEntries?: Readonly<Record<string, boolean | string>>;
}): void {
  if (!__DEV__) {
    throw new Error("Dev storage fixtures are available in development builds only.");
  }
  deleteStorageInstanceById(LEGACY_STORAGE_ID);
  deleteStorageInstanceById(STORAGE_V2_ID);
  deleteStorageInstanceById(DEV_OTHER_STORE_ID);
  resetCachedStorageHandles();

  if (fixture.legacyEntries) {
    const legacy = getLegacyStorage();
    for (const [key, value] of Object.entries(fixture.legacyEntries)) {
      legacy.set(key, value);
    }
  }
  if (fixture.v2Entries) {
    const v2 = getV2Storage();
    for (const [key, value] of Object.entries(fixture.v2Entries)) {
      v2.set(key, value);
    }
  }
  if (fixture.otherStoreEntries) {
    const other = openNamedStorageInstance(DEV_OTHER_STORE_ID);
    for (const [key, value] of Object.entries(fixture.otherStoreEntries)) {
      other.set(key, value);
    }
  }
}

export function resetStorageRuntimeForTests(): void {
  resetCachedStorageHandles();
}
