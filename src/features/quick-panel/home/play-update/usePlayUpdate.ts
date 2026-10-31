import { usePathname } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { clearPendingPlayUpdate, savePendingPlayUpdate, usePlayUpdatePreferences } from "../../store/storage";
import { playUpdate, type PlayUpdateState } from "./play-update-native";

export function usePlayUpdate() {
  const focused = usePathname() === "/";
  const { declinedVersion, setDeclinedVersion, announcementAcknowledged } = usePlayUpdatePreferences();
  const [version, setVersion] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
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
  useEffect(() => { declinedRef.current = declinedVersion; }, [declinedVersion]);

  const complete = async () => {
    console.info("[DEBUG-a4f2] JS complete requested", { alreadyCompleting: completing.current });
    if (!playUpdate || completing.current) return;
    completing.current = true;
    setBusy(true);
    setError(false);
    const success = await playUpdate.complete().catch(() => false);
    if (!success) { completing.current = false; setBusy(false); setError(true); }
  };

  const handleStatus = (status: number, state?: PlayUpdateState) => {
    console.info("[DEBUG-a4f2] JS status", { status, hasState: !!state, revision: revision.current });
    if (status === 6 && ignoreCanceled.current) return;
    revision.current += 1;
    statusRef.current = status;
    if ([1, 2, 3, 11].includes(status)) {
      if (attemptInFlight.current && offeredVersion.current !== null) savePendingPlayUpdate(offeredVersion.current);
      setBusy(true);
      setError(false);
      if (state && state.totalBytes > 0) setProgress(Math.round(100 * state.bytesDownloaded / state.totalBytes));
      if (status === 11) void complete();
    } else if (status === 5 || status === 6) {
      setBusy(false);
      setProgress(null);
      setError(true);
    }
  };

  useEffect(() => {
    if (!playUpdate) return;
    const update = playUpdate;
    let active = true;
    const check = async () => {
      const before = revision.current;
      const info = await update.check().catch(() => null);
      console.info("[DEBUG-a4f2] JS check", { active, stale: before !== revision.current, status: info?.status ?? null });
      if (!active) return;
      setChecked(true);
      if (!info || before !== revision.current) return;
      if (info.versionCode > 0) { offeredVersion.current = info.versionCode; setVersion(info.versionCode); }
      if ([1, 2, 3, 11].includes(info.status) || ([5, 6].includes(info.status) && String(info.versionCode) !== declinedRef.current)) handleStatus(info.status);
      else if (!info.available) setVersion(null);
    };
    const subscription = update.addListener("onUpdateState", state => handleStatus(state.status, state));
    void check();
    const appState = AppState.addEventListener("change", state => { if (state === "active") void check(); });
    return () => { active = false; subscription.remove(); appState.remove(); };
    // The listener must survive route changes and preference updates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!focused || !checked || !playUpdate || busy || starting || error) return;
    let active = true;
    const before = revision.current;
    void playUpdate.check().then(info => {
      if (!active || !info || before !== revision.current) return;
      if (info.versionCode > 0) { offeredVersion.current = info.versionCode; setVersion(info.versionCode); }
      if ([1, 2, 3, 11].includes(info.status) || ([5, 6].includes(info.status) && String(info.versionCode) !== declinedRef.current)) handleStatus(info.status);
      else if (!info.available) setVersion(null);
    }).catch(() => {});
    return () => { active = false; };
    // A fresh check is needed when returning home.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focused]);

  useEffect(() => {
    if (!busy || !playUpdate) return;
    const update = playUpdate;
    let checks = 0;
    const timer = setInterval(() => {
      checks += 1;
      console.info("[DEBUG-a4f2] diagnostic check", { checks });
      void update.check().catch(() => null);
      if (checks >= 6) clearInterval(timer);
    }, 5000);
    return () => clearInterval(timer);
  }, [busy]);

  const decline = () => {
    clearPendingPlayUpdate();
    if (offeredVersion.current !== null) {
      declinedRef.current = String(offeredVersion.current);
      setDeclinedVersion(declinedRef.current);
    }
    setVersion(null); setBusy(false); setError(false);
  };
  const start = async () => {
    if (!playUpdate || starting) return;
    if (error && statusRef.current === 11) { await complete(); return; }
    ignoreCanceled.current = false;
    attemptInFlight.current = true;
    setStarting(true); setError(false);
    const result = await playUpdate.start().catch(() => "failed" as const);
    console.info("[DEBUG-a4f2] JS start result", { result, status: statusRef.current });
    attemptInFlight.current = false;
    setStarting(false);
    if (result === "accepted") {
      if (offeredVersion.current !== null) savePendingPlayUpdate(offeredVersion.current);
      if (statusRef.current !== 5 && statusRef.current !== 6) setBusy(true);
    }
    if (result === "failed") { setBusy(false); setError(true); }
    if (result === "declined") { ignoreCanceled.current = true; setBusy(false); setError(false); }
  };
  return {
    busy, starting, checked, decline, error, progress, start,
    showOffer: focused && version !== null && String(version) !== declinedVersion && announcementAcknowledged && !busy && !starting && !error,
    showDialog: announcementAcknowledged && (busy || starting || error || (focused && version !== null && String(version) !== declinedVersion)),
  };
}
