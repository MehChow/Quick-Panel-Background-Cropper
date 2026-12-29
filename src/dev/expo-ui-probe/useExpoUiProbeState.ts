import { useEffect, useState } from "react";
import type { ProbeLocale } from "./probe-copy";
import type { WidthPreviewMode } from "./ProbeHeaderControls";

export function useExpoUiProbeState() {
  const [widthMode, setWidthMode] = useState<WidthPreviewMode>("auto");
  const [localeOverride, setLocaleOverride] = useState<ProbeLocale | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [interactiveOpen, setInteractiveOpen] = useState(false);
  const [composeSheetOpen, setComposeSheetOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [downloadSeconds, setDownloadSeconds] = useState(12);
  const [blockedDismissAttempts, setBlockedDismissAttempts] = useState(0);
  const [lastEvent, setLastEvent] = useState("Ready");

  useEffect(() => {
    if (!downloadOpen) {
      return;
    }
    const interval = setInterval(() => {
      setDownloadSeconds((seconds) => {
        if (seconds <= 1) {
          setDownloadOpen(false);
          setLastEvent("download-dialog:auto-finished");
          return 12;
        }
        return seconds - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [downloadOpen]);

  return {
    blockedDismissAttempts,
    composeSheetOpen,
    downloadOpen,
    downloadSeconds,
    helpOpen,
    interactiveOpen,
    lastEvent,
    localeOverride,
    openComposeSheet: () => {
      setComposeSheetOpen(true);
      setLastEvent("compose-sheet:open");
    },
    openDownloadDialog: () => {
      setBlockedDismissAttempts(0);
      setDownloadSeconds(12);
      setDownloadOpen(true);
      setLastEvent("download-dialog:open");
    },
    openHelpSheet: () => {
      setHelpOpen(true);
      setLastEvent("help-sheet:open");
    },
    openInteractiveSheet: () => {
      setInteractiveOpen(true);
      setLastEvent("interactive-sheet:open");
    },
    recordBlockedDismiss: () => {
      setBlockedDismissAttempts((count) => count + 1);
      setLastEvent("download-dialog:blocked-dismiss");
    },
    setComposeSheetOpen,
    setHelpOpen,
    setInteractiveOpen,
    setLastEvent,
    setLocaleOverride,
    setWidthMode,
    widthMode,
  };
}
