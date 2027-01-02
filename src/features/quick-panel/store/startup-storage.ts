import {
  applyDevStorageFixture,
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
  storageBoundaryKey,
} from "./persistence/storage-instance";

export {
  LEGACY_STORAGE_ID,
  STORAGE_V2_ID,
  applyDevStorageFixture,
  inspectDevStorageDiagnostics,
  readStorageBoundaryRecord,
  resetStorageRuntimeForTests,
  storageBoundaryKey,
};

export type {
  StartupStorageResolution,
  StorageBoundaryOrigin,
  StorageBoundaryState,
  StorageDiagnosticsSnapshot,
  StorageV2BoundaryRecord,
};

export function inspectAndPrepareStartupStorage(
  now?: number,
): StartupStorageResolution {
  return inspectAndPrepareStartupStorageImpl(now);
}
