import { usePathname } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { activeReleaseAnnouncement } from "../../release/ReleaseAnnouncementContent";
import {
  clearPendingPlayUpdate,
  savePendingPlayUpdate,
  usePlayUpdatePreferences,
} from "../../store/launch-storage";
import { playUpdate, type PlayUpdateState } from "./play-update-native";

const ACTIVE_STATUSES = [1, 2, 3, 11];

function clampProgress(bytesDownloaded: number, totalBytes: number): number {
  return Math.max(0, Math.min(100, Math.round((100 * bytesDownloaded) / totalBytes)));
}

export function usePlayUpdate() {
  const focused = usePathname() === "/";
  const { declinedVersion, setDeclinedVersion, announcementAcknowledged } =
    usePlayUpdatePreferences(activeReleaseAnnouncement.id);
  const [version, setVersion] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const [checked, setChecked] = useState(!playUpdate);
  const [starting, setStarting] = useState(false);
  const statusRef = useRef(0);
  const completing = useRef(false);
  const ignoreCanceled = useRef(false);
  const attemptInFlight = useRef(false);
  const revision = useRef(0);
  const offeredVersion = useRef<number | null>(null);
  const declinedRef = useRef(declinedVersion);
  useEffect(() => {
    declinedRef.current = declinedVersion;
  }, [declinedVersion]);

  const complete = async () => {
    if (!playUpdate || completing.current) return;
    completing.current = true;
    setBusy(true);
    setInstalling(true);
    setError(false);
    const success = await playUpdate.complete().catch(() => false);
    if (!success) {
      completing.current = false;
      setBusy(false);
      setInstalling(false);
      setError(true);
    }
  };

  const handleStatus = (status: number, state?: PlayUpdateState) => {
    if (status === 6 && ignoreCanceled.current) return;
    revision.current += 1;
    statusRef.current = status;
    if (ACTIVE_STATUSES.includes(status)) {
      if (attemptInFlight.current && offeredVersion.current !== null) {
        savePendingPlayUpdate(offeredVersion.current);
      }
      setBusy(true);
      setError(false);
      if (status === 3 || status === 11) {
        setInstalling(true);
      } else {
        setInstalling(false);
        if (state && state.totalBytes > 0) {
          setProgress(clampProgress(state.bytesDownloaded, state.totalBytes));
        }
      }
      if (status === 11) void complete();
    } else if (status === 5 || status === 6) {
      completing.current = false;
      setBusy(false);
      setInstalling(false);
      setProgress(null);
      setError(true);
    }
  };

  const applyCheckInfo = (info: { available: boolean; status: number; versionCode: number } | null) => {
    if (!info) return;
    if (info.versionCode > 0) {
      offeredVersion.current = info.versionCode;
      setVersion(info.versionCode);
    }
    if (
      ACTIVE_STATUSES.includes(info.status) ||
      ([5, 6].includes(info.status) && String(info.versionCode) !== declinedRef.current)
    ) {
      handleStatus(info.status);
    } else if (!info.available) {
      setVersion(null);
    }
  };

  useEffect(() => {
    if (!playUpdate) return;
    const update = playUpdate;
    let active = true;
    const check = async () => {
      const before = revision.current;
      const info = await update.check().catch(() => null);
      if (!active) return;
      setChecked(true);
      if (!info || before !== revision.current) return;
      applyCheckInfo(info);
    };
    const subscription = update.addListener("onUpdateState", (state) =>
      handleStatus(state.status, state),
    );
    void check();
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") void check();
    });
    return () => {
      active = false;
      subscription.remove();
      appState.remove();
    };
    // The listener must survive route changes and preference updates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!focused || !checked || !playUpdate || busy || starting || error) return;
    let active = true;
    const before = revision.current;
    void playUpdate
      .check()
      .then((info) => {
        if (!active || !info || before !== revision.current) return;
        applyCheckInfo(info);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
    // A fresh check is needed when returning home.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focused]);

  const decline = () => {
    clearPendingPlayUpdate();
    if (offeredVersion.current !== null) {
      declinedRef.current = String(offeredVersion.current);
      setDeclinedVersion(declinedRef.current);
    }
    completing.current = false;
    setVersion(null);
    setBusy(false);
    setInstalling(false);
    setProgress(null);
    setError(false);
  };

  const start = async () => {
    if (!playUpdate || starting || busy || attemptInFlight.current) return;
    if (error && statusRef.current === 11) {
      await complete();
      return;
    }
    statusRef.current = 0;
    ignoreCanceled.current = false;
    attemptInFlight.current = true;
    setStarting(true);
    setError(false);
    const result = await playUpdate.start().catch(() => "failed" as const);
    attemptInFlight.current = false;
    setStarting(false);
    if (result === "accepted") {
      if (offeredVersion.current !== null) savePendingPlayUpdate(offeredVersion.current);
      if (statusRef.current !== 5 && statusRef.current !== 6) setBusy(true);
    }
    if (result === "failed") {
      setBusy(false);
      setInstalling(false);
      setError(true);
    }
    if (result === "declined") {
      ignoreCanceled.current = true;
      setBusy(false);
      setInstalling(false);
      setError(false);
    }
  };

  return {
    busy,
    checked,
    decline,
    error,
    installing,
    progress,
    showDialog:
      announcementAcknowledged &&
      (busy ||
        starting ||
        error ||
        (focused && version !== null && String(version) !== declinedVersion)),
    showOffer:
      focused &&
      version !== null &&
      String(version) !== declinedVersion &&
      announcementAcknowledged &&
      !busy &&
      !starting &&
      !error,
    start,
    starting,
  };
}
