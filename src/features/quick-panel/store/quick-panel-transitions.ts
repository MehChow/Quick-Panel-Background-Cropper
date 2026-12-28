import { createAdvancedPreset } from "../calibration/advanced/advanced-geometry";
import { createButtonsPreset } from "../calibration/advanced/buttons-geometry";
import { createCombinedPreset } from "../calibration/advanced/combined/combined-preset";
import { s25PlusOneUi85Preset } from "../model/preset";
import { clampTransform, getFitTransform } from "../model/image-placement";
import type { ExportFailure, ExportProgress } from "../model/export-status";
import type {
  AdvancedCalibration,
  AdvancedButtonsCalibration,
  AdvancedCombinedCalibration,
  AdvancedTarget,
  GeneratedExport,
  ImageTransform,
  PickedImage,
  QuickPanelPreset,
} from "../model/types";
import { panelIds } from "../model/panel-ids";
import {
  createResetWorkState,
  type QuickPanelStateData,
} from "./quick-panel-defaults";

type QuickPanelStatePatch = Partial<QuickPanelStateData>;

export function getLandingState(): QuickPanelStatePatch {
  return { step: "landing", selectedAdvancedTarget: null, advancedDraft: null, advancedButtonsDraft: null, advancedCombinedDraft: null, ...createResetWorkState(), error: null };
}

export function getModeSelectionState(): QuickPanelStatePatch {
  return { step: "selectMode", selectedAdvancedTarget: null, advancedDraft: null, advancedButtonsDraft: null, advancedCombinedDraft: null, ...createResetWorkState(), error: null };
}

export function getTargetState(
  target: AdvancedTarget,
  state: QuickPanelStateData,
): QuickPanelStatePatch {
  const { advancedCalibration, advancedButtonsCalibration, advancedCombinedCalibration } = state;
  const preset = target === "controls" && advancedCalibration ? createAdvancedPreset(advancedCalibration)
    : target === "buttons" && advancedButtonsCalibration ? createButtonsPreset(advancedButtonsCalibration)
    : target === "combined" && advancedCombinedCalibration ? createCombinedPreset(advancedCombinedCalibration)
    : null;
  return {
    selectedAdvancedTarget: target,
    activePreset: preset ?? s25PlusOneUi85Preset,
    step: preset ? "imageSelection" : "advancedCalibration",
    advancedDraft: null,
    advancedButtonsDraft: null,
    advancedCombinedDraft: null,
    ...createResetWorkState(),
    error: null,
  };
}

export function getAdvancedCalibrationState(
  advancedCalibration: AdvancedCalibration | null,
): QuickPanelStatePatch {
  return {
    selectedAdvancedTarget: "controls",
    step: "advancedCalibration",
    advancedDraft: {
      screenshot: null,
      outerRect: advancedCalibration?.outerRect ?? null,
      enabledPanels: advancedCalibration?.enabledPanels ?? panelIds,
      panels: advancedCalibration?.panels ?? null,
    },
    advancedButtonsDraft: null,
    advancedCombinedDraft: null,
    ...createResetWorkState(),
    error: null,
  };
}

export function getAdvancedButtonsCalibrationState(
  advancedButtonsCalibration: AdvancedButtonsCalibration | null,
): QuickPanelStatePatch {
  return {
    selectedAdvancedTarget: "buttons",
    step: "advancedCalibration",
    advancedDraft: null,
    advancedCombinedDraft: null,
    advancedButtonsDraft: {
      screenshot: null,
      outerRect: advancedButtonsCalibration?.outerRect ?? null,
      buttons: advancedButtonsCalibration?.buttons ?? [],
    },
    ...createResetWorkState(),
    error: null,
  };
}

export function getAdvancedCombinedCalibrationState(
  calibration: AdvancedCombinedCalibration | null,
): QuickPanelStatePatch {
  return {
    selectedAdvancedTarget: "combined",
    step: "advancedCalibration",
    advancedDraft: null,
    advancedButtonsDraft: null,
    advancedCombinedDraft: {
      screenshot: null,
      outerRect: calibration?.outerRect ?? null,
      enabledControls: calibration?.enabledControls ?? [...panelIds],
      controlPanels: calibration?.controlPanels ?? null,
      buttons: calibration?.buttons ?? [],
    },
    ...createResetWorkState(),
    error: null,
  };
}

export function getAcceptAdvancedCalibrationResult(calibration: AdvancedCalibration) {
  return {
    activePreset: createAdvancedPreset(calibration),
    advancedCalibration: calibration,
    advancedDraft: null,
    step: "imageSelection",
    ...createResetWorkState(),
    error: null,
  } satisfies QuickPanelStatePatch;
}

export function getAcceptAdvancedButtonsCalibrationResult(calibration: AdvancedButtonsCalibration) {
  return {
    activePreset: createButtonsPreset(calibration),
    advancedButtonsCalibration: calibration,
    advancedButtonsDraft: null,
    step: "imageSelection",
    ...createResetWorkState(),
    error: null,
  } satisfies QuickPanelStatePatch;
}

export function getAcceptAdvancedCombinedCalibrationResult(calibration: AdvancedCombinedCalibration) {
  return {
    activePreset: createCombinedPreset(calibration),
    advancedCombinedCalibration: calibration,
    advancedCombinedDraft: null,
    step: "imageSelection",
    ...createResetWorkState(),
    error: null,
  } satisfies QuickPanelStatePatch;
}

export function getImageState(image: PickedImage, activePreset: QuickPanelPreset): QuickPanelStatePatch {
  return { image, transform: getFitTransform(image, activePreset), exports: [], exportFailure: null, step: "adjustBackground", error: null };
}

export function getStartImageProcessingState(): QuickPanelStatePatch {
  return { error: null, errorKey: null, exportFailure: null, isProcessingImage: true };
}

export function getFinishImageProcessingState(
  image: PickedImage,
  activePreset: QuickPanelPreset,
): QuickPanelStatePatch {
  return {
    ...getImageState(image, activePreset),
    errorKey: null,
    isProcessingImage: false,
  };
}

export function getFailImageProcessingState(
  message: string | null,
  errorKey: string | null,
): QuickPanelStatePatch {
  return { error: message, errorKey, isProcessingImage: false };
}

export function getTransformState(transform: ImageTransform, image: PickedImage | null, activePreset: QuickPanelPreset): QuickPanelStatePatch {
  return { transform: image ? clampTransform(transform, image, activePreset) : transform };
}

export function getResetFitState(image: PickedImage | null, activePreset: QuickPanelPreset): QuickPanelStatePatch | null {
  return image ? { transform: getFitTransform(image, activePreset), error: null, exportFailure: null } : null;
}

export function getStartExportState(progress: ExportProgress | null = null): QuickPanelStatePatch {
  return { isExporting: true, exportProgress: progress, exportFailure: null, error: null, exports: [] };
}

export function getExportProgressState(progress: ExportProgress | null): QuickPanelStatePatch {
  return { exportProgress: progress };
}

export function getFinishExportState(exports: GeneratedExport[]): QuickPanelStatePatch {
  return { isExporting: false, exportProgress: null, exportFailure: null, exports, step: "exported" };
}

export function getFailExportState(message: string, failure: ExportFailure | null = null): QuickPanelStatePatch {
  return { isExporting: false, exportProgress: null, exportFailure: failure, error: message };
}

export function getCancelExportState(): QuickPanelStatePatch {
  return { isExporting: false, exportProgress: null };
}

export function getClearExportFailureState(): QuickPanelStatePatch {
  return { exportFailure: null, error: null };
}
