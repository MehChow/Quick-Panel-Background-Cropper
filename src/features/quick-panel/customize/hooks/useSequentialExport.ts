import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ExportProgress } from "../../model/export-status";
import type { PickedImage, QuickPanelPreset } from "../../model/types";
import { useQuickPanelStore } from "../../store/quick-panel-store";
import {
  useSequentialExportLifecycle,
  type SequentialExportState as LifecycleSequentialExportState,
} from "./useSequentialExportLifecycle";

export type { ExportSurfaceToken } from "./useSequentialExportLifecycle";

export interface SequentialExportState extends LifecycleSequentialExportState {
  isNavigatingToResult: boolean;
}

interface UseSequentialExportParams {
  image: PickedImage | null;
  isProcessingImage: boolean;
  preset: QuickPanelPreset;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
}

export function useSequentialExport(
  params: UseSequentialExportParams,
): SequentialExportState {
  const router = useRouter();
  const [completedProgress, setCompletedProgress] =
    useState<ExportProgress | null>(null);
  const isNavigatingRef = useRef(false);
  const {
    cancelExport,
    failExport,
    finishExport,
    markExportStarted,
    setExportProgress,
  } = useQuickPanelStore(
    useShallow((state) => ({
      cancelExport: state.cancelExport,
      failExport: state.failExport,
      finishExport: state.finishExport,
      markExportStarted: state.startExport,
      setExportProgress: state.setExportProgress,
    })),
  );

  const lifecycle = useSequentialExportLifecycle({
    ...params,
    onStarted: (progress) => {
      isNavigatingRef.current = false;
      setCompletedProgress(null);
      markExportStarted(progress);
    },
    onProgress: setExportProgress,
    onFinished: (files) => {
      const total = Math.max(1, files.length);
      isNavigatingRef.current = true;
      // Keep the completed F5 overlay visible until Result replaces this route.
      setCompletedProgress({ completed: total, phase: "saving", total });
      finishExport(files);
      router.replace("/result");
    },
    onFailed: (failure, message) => {
      isNavigatingRef.current = false;
      setCompletedProgress(null);
      failExport(message, failure);
    },
    onCancelled: () => {
      isNavigatingRef.current = false;
      setCompletedProgress(null);
      cancelExport();
    },
  });

  return {
    ...lifecycle,
    isNavigatingToResult: completedProgress !== null,
    progress: lifecycle.progress ?? completedProgress,
    startExport: () => {
      if (isNavigatingRef.current) {
        return;
      }
      lifecycle.startExport();
    },
  };
}
