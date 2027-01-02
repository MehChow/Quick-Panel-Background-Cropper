import { useRouter } from "expo-router";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { BackHandler } from "react-native";
import { useOwnedImageCache } from "../../../cache/useOwnedImageCache";
import { useImageImport } from "../../../image-import/useImageImport";
import type { PanelRect, PickedImage } from "../../../model/types";
import { useQuickPanelStore } from "../../../store/quick-panel-store";
import { validOuterRect } from "../../../model/calibration-geometry";
import { getSuggestedCalibrationRect } from "../../shared/calibration-preset";

interface SetupOptions {
  atStart: boolean;
  screenshot: PickedImage | null;
  install: (image: PickedImage, rect: PanelRect) => void;
  setOuter: (rect: PanelRect) => void;
  confirm: () => boolean;
}

export function useCalibrationSetup({ atStart, screenshot, install, setOuter, confirm }: SetupOptions) {
  const router = useRouter();
  const cache = useOwnedImageCache();
  const pending = useRef<number | null>(null);
  const leaving = useRef(false);
  const [isCropping, setCropping] = useState(false);
  const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);
  const { importImage, isImporting, cancelImport } = useImageImport((image) => {
    const rect = getSuggestedCalibrationRect(image);
    cache.track(image);
    install(image, rect);
    cache.release(screenshot, image);
  });

  const leaveCalibration = () => {
    if (leaving.current) return;
    leaving.current = true;
    pending.current = null;
    cancelImport();
    setIsLeaveDialogOpen(false);
    const state = useQuickPanelStore.getState();
    // Rebuild the original preset from the saved branch without writing it.
    if (state.selectedAdvancedTarget && !state.selectAdvancedTarget(state.selectedAdvancedTarget)) {
      state.goToModeSelection();
    }
    router.back();
  };

  const requestLeaveCalibration = () => {
    if (isLeaveDialogOpen) setIsLeaveDialogOpen(false);
    else if (atStart) leaveCalibration();
    else setIsLeaveDialogOpen(true);
    return true;
  };

  const handleHardwareBack = useEffectEvent(requestLeaveCalibration);
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => handleHardwareBack());
    return () => subscription.remove();
  }, []);

  const available = () => atStart && !leaving.current && !useQuickPanelStore.getState().isProcessingImage;
  const beginCrop = (token: number) => {
    if (!available()) return;
    pending.current = token;
    setCropping(true);
  };
  const commitCrop = (token: number, rect: PanelRect) => {
    if (pending.current !== token) return;
    pending.current = null;
    setCropping(false);
    if (available() && validOuterRect(rect, screenshot)) setOuter(rect);
  };

  return {
    isLeaveDialogOpen, leaveCalibration, requestLeaveCalibration,
    closeLeaveDialog: () => setIsLeaveDialogOpen(false),
    beginCrop, commitCrop, isCropping, isImporting,
    importScreenshot: async () => {
      if (available() && pending.current === null) await importImage();
    },
    confirmCrop: () => available() && pending.current === null && confirm(),
  };
}
