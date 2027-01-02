import { useMMKVString } from "react-native-mmkv";
import { readStorageBoundaryRecord } from "./persistence/startup-reset-boundary";
import {
  declinedPlayUpdateKey,
  getV2Storage,
  pendingPlayUpdateKey,
  releaseAnnouncementKey,
} from "./persistence/storage-instance";

export interface PlayUpdatePreferences {
  announcementAcknowledged: boolean;
  declinedVersion: string | undefined;
  setDeclinedVersion: (value: string | undefined) => void;
}

export function loadAcknowledgedReleaseAnnouncement(): string | null {
  return getV2Storage().getString(releaseAnnouncementKey) ?? null;
}

// The first acknowledgement in the isolated 2.x store also covers the
// upgrade note. Changing the active release ID cannot bring the note back.
export function hasPendingUpgradeNote(): boolean {
  return (
    loadAcknowledgedReleaseAnnouncement() === null &&
    readStorageBoundaryRecord()?.legacyResetOrigin === "legacy-reset"
  );
}

export function acknowledgeReleaseAnnouncement(id: string) {
  getV2Storage().set(releaseAnnouncementKey, id);
}

export function usePlayUpdatePreferences(
  activeAnnouncementId: string,
): PlayUpdatePreferences {
  const v2Storage = getV2Storage();
  const [declinedVersion, setDeclinedVersion] = useMMKVString(
    declinedPlayUpdateKey,
    v2Storage,
  );
  const [announcement] = useMMKVString(releaseAnnouncementKey, v2Storage);
  return {
    declinedVersion,
    setDeclinedVersion,
    announcementAcknowledged: announcement === activeAnnouncementId,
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
  if (
    !target ||
    !installedVersion ||
    !/^\d+$/.test(target) ||
    !/^\d+$/.test(installedVersion)
  ) {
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
