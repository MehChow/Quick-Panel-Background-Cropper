import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { PlayUpdateDialog } from "./PlayUpdateDialog";
import { usePlayUpdate } from "./usePlayUpdate";

export function PlayUpdateHost({ blocked = false }: { blocked?: boolean }) {
  const update = usePlayUpdate();
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), 1000);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (update.checked || timedOut) SplashScreen.hide();
  }, [update.checked, timedOut]);
  return <PlayUpdateDialog open={!blocked && update.showDialog} state={update.busy ? "updating" : update.error ? "error" : "offer"} progress={update.progress} actionsDisabled={update.starting} onPostpone={update.decline} onUpdate={() => { void update.start(); }} />;
}
