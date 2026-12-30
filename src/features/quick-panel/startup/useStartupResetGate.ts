import {
  confirmLegacyResetAndInitializeV2,
  inspectAndPrepareStartupStorage,
  type StartupStorageResolution,
} from "@/features/quick-panel/store/startup-storage";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef, useState } from "react";
import { BackHandler } from "react-native";

export interface StartupResetGateController {
  handleContinue: () => void;
  handleExit: () => void;
  handleRetry: () => void;
  isWorking: boolean;
  resolution: StartupStorageResolution;
}

export function useStartupResetGate(): StartupResetGateController {
  const actionInFlightRef = useRef(false);
  const [isWorking, setIsWorking] = useState(false);
  const [resolution, setResolution] = useState<StartupStorageResolution>(() => {
    const initial = inspectAndPrepareStartupStorage();
    if (initial.status === "ready") {
      useQuickPanelStore.getState().hydrateFromStorage();
    }
    return initial;
  });

  const isBlocked = resolution.status !== "ready";

  useEffect(() => {
    if (isBlocked) {
      SplashScreen.hide();
    }
  }, [isBlocked]);

  const handleExit = () => {
    if (actionInFlightRef.current) {
      return;
    }
    BackHandler.exitApp();
  };

  useEffect(() => {
    if (!isBlocked) {
      return;
    }
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!actionInFlightRef.current) {
        BackHandler.exitApp();
      }
      return true;
    });
    return () => subscription.remove();
  }, [isBlocked]);

  const handleContinue = () => {
    if (actionInFlightRef.current || resolution.status === "ready") {
      return;
    }
    actionInFlightRef.current = true;
    setIsWorking(true);
    const next = confirmLegacyResetAndInitializeV2();
    if (next.status === "ready") {
      useQuickPanelStore.getState().hydrateFromStorage();
      setResolution(next);
      return;
    }
    actionInFlightRef.current = false;
    setIsWorking(false);
    setResolution(next);
  };

  const handleRetry = () => {
    if (actionInFlightRef.current || resolution.status === "ready") {
      return;
    }
    actionInFlightRef.current = true;
    setIsWorking(true);
    const next = inspectAndPrepareStartupStorage();
    if (next.status === "ready") {
      useQuickPanelStore.getState().hydrateFromStorage();
      setResolution(next);
      return;
    }
    actionInFlightRef.current = false;
    setIsWorking(false);
    setResolution(next);
  };

  return {
    handleContinue,
    handleExit,
    handleRetry,
    isWorking,
    resolution,
  };
}
