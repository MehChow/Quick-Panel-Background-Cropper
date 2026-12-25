import { useEffect, useState } from "react";
import { Keyboard } from "react-native";
import { type GalleryLocale, resolveGalleryLocale } from "./gallery-copy";

export type GalleryViewportPreset = "390" | "320" | "wide" | "short";
export type GalleryDialogKind = "none" | "highlight" | "error" | "success" | "downloading";

export function useComponentGalleryState(
  deviceLocale: string | undefined,
  onBack: () => void,
) {
  const [locale, setLocale] = useState<GalleryLocale>(() =>
    resolveGalleryLocale(deviceLocale),
  );
  const [viewportPreset, setViewportPreset] = useState<GalleryViewportPreset>("390");
  const [activeDialog, setActiveDialog] = useState<GalleryDialogKind>("none");
  const [isHelpSheetOpen, setIsHelpSheetOpen] = useState(false);
  const [downloadSecondsLeft, setDownloadSecondsLeft] = useState(5);
  const [blockedDismissAttempts, setBlockedDismissAttempts] = useState(0);
  const [keyboardText, setKeyboardText] = useState("");
  const [lastEvent, setLastEvent] = useState("ready");

  const log = (entry: string) => {
    setLastEvent(entry);
  };

  useEffect(() => {
    if (activeDialog !== "downloading") {
      return;
    }

    const timer = setInterval(() => {
      setDownloadSecondsLeft((current) => {
        if (current <= 1) {
          clearInterval(timer);
          setActiveDialog("none");
          setLastEvent("dialog:downloading:auto-complete");
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeDialog]);

  const openDialog = (kind: Exclude<GalleryDialogKind, "none">) => {
    if (kind === "downloading") {
      setDownloadSecondsLeft(5);
      setBlockedDismissAttempts(0);
    }
    setIsHelpSheetOpen(false);
    setActiveDialog(kind);
    log(`dialog:${kind}:open`);
  };

  const closeDialog = (reason: string) => {
    setActiveDialog("none");
    log(`dialog:${reason}`);
  };

  const openHelpSheet = () => {
    setActiveDialog("none");
    setIsHelpSheetOpen(true);
    log("sheet:help:open");
  };

  const closeHelpSheet = (reason: string) => {
    setIsHelpSheetOpen(false);
    log(`sheet:help:${reason}`);
  };

  const recordBlockedDismiss = () => {
    setBlockedDismissAttempts((count) => count + 1);
    log("dialog:downloading:blocked");
  };

  const handleHardwareBack = (): boolean => {
    if (Keyboard.isVisible()) {
      Keyboard.dismiss();
      log("back:keyboard-dismissed");
      return true;
    }
    if (activeDialog === "downloading") {
      recordBlockedDismiss();
      return true;
    }
    if (activeDialog !== "none") {
      closeDialog("back");
      return true;
    }
    if (isHelpSheetOpen) {
      closeHelpSheet("back");
      return true;
    }
    log("back:screen");
    onBack();
    return true;
  };

  return {
    activeDialog,
    blockedDismissAttempts,
    closeDialog,
    closeHelpSheet,
    downloadSecondsLeft,
    handleHardwareBack,
    isHelpSheetOpen,
    keyboardText,
    lastEvent,
    locale,
    log,
    openDialog,
    openHelpSheet,
    recordBlockedDismiss,
    setKeyboardText,
    setLocale,
    setViewportPreset,
    viewportPreset,
  };
}
