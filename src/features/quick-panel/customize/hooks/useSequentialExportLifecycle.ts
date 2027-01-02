import { recordCrashlyticsError } from "@/lib/crashlytics";
import { Image as ExpoImage } from "expo-image";
import { useEffect, useRef, useState } from "react";
import type { ViewInstance } from "react-native";
import { getButtonIdentifierLayoutKind } from "../../model/button-identifier-layout";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import {
  ExportStageError,
  isExportStageError,
  type ExportFailure,
  type ExportPhase,
  type ExportProgress,
} from "../../model/export-status";
import { translate } from "../../model/i18n";
import type {
  GeneratedExport,
  PanelDefinition,
  PanelId,
  PickedImage,
  QuickPanelPreset,
} from "../../model/types";
import { createExportSurfaceReadiness } from "../export-surface-readiness";
import { scheduleExportWork } from "../schedule-export-work";
import {
  capturePanelExport,
  cleanupCapturedExports,
  saveCapturedExports,
} from "../../shared/export-files";

export interface ExportSurfaceToken {
  contentMode?: ButtonIdentifierContentMode;
  panelId: PanelId;
  runId: number;
}

export interface SequentialExportState {
  activePanel: PanelDefinition | null;
  activeToken: ExportSurfaceToken | null;
  exportRef: React.RefObject<ViewInstance | null>;
  markIdentifierReady: (token: ExportSurfaceToken) => void;
  markImageReady: (token: ExportSurfaceToken) => void;
  onProgressFilled?: () => void;
  progress: ExportProgress | null;
  startExport: () => void;
}

interface UseSequentialExportLifecycleParams {
  image: PickedImage | null;
  isProcessingImage: boolean;
  preset: QuickPanelPreset;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  onStarted: (progress: ExportProgress) => void;
  onProgress?: (progress: ExportProgress) => void;
  onFinished: (files: GeneratedExport[]) => void;
  onFailed: (failure: ExportFailure, message: string) => void;
  onCancelled?: () => void;
}

interface ActiveSurface {
  captureScheduled: boolean;
  index: number;
  panel: PanelDefinition;
  readiness: ReturnType<typeof createExportSurfaceReadiness>;
  runPreset: QuickPanelPreset;
  token: ExportSurfaceToken;
}

function tokensMatch(
  first: ExportSurfaceToken,
  second: ExportSurfaceToken,
) {
  return (
    first.runId === second.runId
    && first.panelId === second.panelId
    && (first.contentMode ?? null) === (second.contentMode ?? null)
  );
}

function resolveExportFailure(
  error: unknown,
  phase: ExportPhase,
  savedCount: number,
  totalCount: number,
): ExportFailure {
  if (phase === "capturing") {
    return { kind: "capture", savedCount: 0, totalCount };
  }
  if (isExportStageError(error)) {
    return {
      kind: error.kind,
      savedCount: error.savedCount,
      totalCount: error.totalCount || totalCount,
    };
  }
  return {
    kind: savedCount > 0 ? "galleryPartialWrite" : "galleryWrite",
    savedCount,
    totalCount,
  };
}

export function useSequentialExportLifecycle({
  image,
  isProcessingImage,
  preset,
  buttonIdentifierContentMode,
  onStarted,
  onProgress,
  onFinished,
  onFailed,
  onCancelled,
}: UseSequentialExportLifecycleParams): SequentialExportState {
  const [activeSurface, setActiveSurface] = useState<ActiveSurface | null>(null);
  const [progress, setProgress] = useState<ExportProgress | null>(null);
  const [onProgressFilled, setOnProgressFilled] = useState<() => void>();
  const exportRef = useRef<ViewInstance | null>(null);
  const activeRef = useRef<ActiveSurface | null>(null);
  const capturedRef = useRef<GeneratedExport[]>([]);
  const currentRunRef = useRef(0);
  const isRunningRef = useRef(false);
  const nextFrameRef = useRef<number | null>(null);
  const runIdRef = useRef(0);
  const savedCountRef = useRef(0);
  const scheduledTaskRef = useRef<ReturnType<typeof scheduleExportWork> | null>(null);
  const onCancelledRef = useRef(onCancelled);

  useEffect(() => {
    onCancelledRef.current = onCancelled;
  }, [onCancelled]);

  const clearScheduledWork = () => {
    scheduledTaskRef.current?.cancel();
    scheduledTaskRef.current = null;
    if (nextFrameRef.current !== null) {
      cancelAnimationFrame(nextFrameRef.current);
      nextFrameRef.current = null;
    }
  };

  const updateProgress = (nextProgress: ExportProgress) => {
    setProgress(nextProgress);
    onProgress?.(nextProgress);
  };

  const failRun = async (
    error: unknown,
    runId: number,
    phase: ExportPhase,
    runPreset: QuickPanelPreset,
  ) => {
    if (currentRunRef.current !== runId) {
      return;
    }
    const savedCount = savedCountRef.current;
    const totalCount = runPreset.goodLockOrder.length;
    const failure = resolveExportFailure(error, phase, savedCount, totalCount);
    currentRunRef.current = 0;
    isRunningRef.current = false;
    savedCountRef.current = 0;
    clearScheduledWork();
    activeRef.current = null;
    setActiveSurface(null);
    setProgress(null);
    setOnProgressFilled(undefined);
    const captured = capturedRef.current;
    capturedRef.current = [];
    try {
      await cleanupCapturedExports(captured);
    } finally {
      void recordCrashlyticsError(error, {
        action: "export_images",
        presetId: runPreset.id,
      });
      onFailed(
        failure,
        error instanceof Error
          ? error.message
          : translate("errors.unableToExport"),
      );
    }
  };

  const finishRun = async (runId: number, runPreset: QuickPanelPreset) => {
    if (currentRunRef.current !== runId) {
      return;
    }
    const captured = [...capturedRef.current];
    const total = captured.length;
    savedCountRef.current = 0;
    // Start saving immediately. Only this run's final fill can release its Result.
    const filled = new Promise<void>((resolve) => {
      setOnProgressFilled(() => () => resolve());
    });
    updateProgress({ phase: "capturing", completed: total, total });
    updateProgress({ phase: "saving", completed: 0, total });
    try {
      await saveCapturedExports(captured, {
        onSaved: (savedCount) => {
          if (currentRunRef.current !== runId) {
            return;
          }
          savedCountRef.current = savedCount;
          updateProgress({ phase: "saving", completed: savedCount, total });
        },
      });
      await filled;
      if (currentRunRef.current !== runId) {
        return;
      }
      currentRunRef.current = 0;
      isRunningRef.current = false;
      capturedRef.current = [];
      savedCountRef.current = 0;
      setProgress(null);
      setOnProgressFilled(undefined);
      onFinished(captured);
    } catch (error) {
      await failRun(error, runId, "saving", runPreset);
    }
  };

  const mountPanel = (
    runId: number,
    index: number,
    contentMode: ButtonIdentifierContentMode,
    runPreset: QuickPanelPreset,
  ) => {
    if (currentRunRef.current !== runId) {
      return;
    }
    const panelId = runPreset.goodLockOrder[index];
    const panel = panelId ? runPreset.panels[panelId] : null;
    if (!panel) {
      void finishRun(runId, runPreset);
      return;
    }
    const identifier = panel.buttonIdentifier;
    const waitsForIdentifier = Boolean(
      contentMode !== "none"
      && identifier
      && getButtonIdentifierLayoutKind(identifier) === "horizontal",
    );
    const token: ExportSurfaceToken = { contentMode, panelId: panel.id, runId };
    const nextSurface: ActiveSurface = {
      captureScheduled: false,
      index,
      panel,
      readiness: createExportSurfaceReadiness(waitsForIdentifier),
      runPreset,
      token,
    };
    activeRef.current = nextSurface;
    setActiveSurface(nextSurface);
  };

  const captureActivePanel = async (surface: ActiveSurface) => {
    const runId = surface.token.runId;
    const { runPreset } = surface;
    const total = runPreset.goodLockOrder.length;
    try {
      const ref = exportRef.current;
      if (!ref) {
        throw new ExportStageError(
          "capture",
          translate("errors.exportSurfaceMissing", {
            panel: surface.panel.label,
          }),
          { savedCount: 0, totalCount: total },
        );
      }
      const captured = await capturePanelExport(ref, surface.panel);
      if (currentRunRef.current !== runId) {
        await cleanupCapturedExports([captured]);
        return;
      }
      capturedRef.current.push(captured);
      activeRef.current = null;
      setActiveSurface(null);
      if (surface.index === total - 1) {
        await finishRun(runId, runPreset);
        return;
      }
      updateProgress({
        phase: "capturing",
        completed: capturedRef.current.length,
        total,
      });

      nextFrameRef.current = requestAnimationFrame(() => {
        nextFrameRef.current = null;
        mountPanel(
          runId,
          surface.index + 1,
          surface.token.contentMode ?? buttonIdentifierContentMode,
          runPreset,
        );
      });
    } catch (error) {
      await failRun(error, runId, "capturing", runPreset);
    }
  };

  const scheduleCaptureIfReady = (
    token: ExportSurfaceToken,
    isReady: boolean,
  ) => {
    const active = activeRef.current;
    if (
      !isReady
      || !active
      || active.captureScheduled
      || currentRunRef.current !== token.runId
      || !tokensMatch(active.token, token)
    ) {
      return;
    }
    active.captureScheduled = true;
    scheduledTaskRef.current = scheduleExportWork(() => {
      scheduledTaskRef.current = null;
      void captureActivePanel(active);
    });
  };

  const markIdentifierReady = (token: ExportSurfaceToken) => {
    const active = activeRef.current;
    if (!active || currentRunRef.current !== token.runId || !tokensMatch(active.token, token)) {
      return;
    }
    scheduleCaptureIfReady(token, active.readiness.markIdentifierReady());
  };

  const markImageReady = (token: ExportSurfaceToken) => {
    const active = activeRef.current;
    if (!active || currentRunRef.current !== token.runId || !tokensMatch(active.token, token)) {
      return;
    }
    scheduleCaptureIfReady(token, active.readiness.markImageLoaded());
  };

  const startExport = () => {
    const total = preset.goodLockOrder.length;
    if (!image || isProcessingImage || isRunningRef.current || total === 0) {
      return;
    }
    const runId = runIdRef.current + 1;
    const runContentMode = buttonIdentifierContentMode;
    const runPreset = preset;
    runIdRef.current = runId;
    currentRunRef.current = runId;
    isRunningRef.current = true;
    capturedRef.current = [];
    savedCountRef.current = 0;
    const initialProgress: ExportProgress = {
      phase: "capturing",
      completed: 0,
      total,
    };
    setProgress(initialProgress);
    onStarted(initialProgress);

    void ExpoImage.prefetch(image.uri, "memory-disk")
      .then((didPrefetch) => {
        if (!didPrefetch) {
          void recordCrashlyticsError(new Error("Export image prefetch failed"), {
            action: "prefetch_export_image",
            presetId: runPreset.id,
          });
        }
      })
      .catch((error) => {
        void recordCrashlyticsError(error, {
          action: "prefetch_export_image",
          presetId: runPreset.id,
        });
      })
      .finally(() => mountPanel(runId, 0, runContentMode, runPreset));
  };

  useEffect(() => () => {
    const wasRunning = isRunningRef.current;
    currentRunRef.current = 0;
    isRunningRef.current = false;
    savedCountRef.current = 0;
    clearScheduledWork();
    const captured = capturedRef.current;
    capturedRef.current = [];
    if (captured.length > 0) {
      void cleanupCapturedExports(captured);
    }
    if (wasRunning) {
      onCancelledRef.current?.();
    }
  }, []);

  return {
    activePanel: activeSurface?.panel ?? null,
    activeToken: activeSurface?.token ?? null,
    exportRef,
    markIdentifierReady,
    markImageReady,
    onProgressFilled,
    progress,
    startExport,
  };
}
