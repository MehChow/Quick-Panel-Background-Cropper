import {
  createAdvancedPreset,
  createButtonsPreset,
  createCombinedPreset,
} from "../model/calibration-presets";
import { s25PlusOneUi85Preset } from "../model/preset";
import { clampTransform, getFitTransform } from "../model/image-placement";
import type { ExportFailure, ExportProgress } from "../model/export-status";
import type {
  AdvancedTarget,
  GeneratedExport,
  ImageTransform,
  PickedImage,
  QuickPanelPreset,
} from "../model/types";
import {
  createInitialCalibrationDraft,
  type SavedTargetCalibrations,
  type SerializedCalibration,
} from "./calibration-draft";
import {
  createResetWorkState,
  type QuickPanelStateData,
} from "./quick-panel-defaults";

type QuickPanelStatePatch = Partial<QuickPanelStateData>;

export function getLandingState(): QuickPanelStatePatch {
  return {
    step: "landing",
    selectedAdvancedTarget: null,
    calibrationDraft: null,
    ...createResetWorkState(),
    error: null,
  };
}

export function getModeSelectionState(): QuickPanelStatePatch {
  return {
    step: "selectMode",
    selectedAdvancedTarget: null,
    calibrationDraft: null,
    ...createResetWorkState(),
    error: null,
  };
}

export function getTargetState(
  target: AdvancedTarget,
  state: QuickPanelStateData,
): QuickPanelStatePatch {
  const {
    advancedCalibration,
    advancedButtonsCalibration,
    advancedCombinedCalibration,
  } = state;
  const preset =
    target === "controls" && advancedCalibration
      ? createAdvancedPreset(advancedCalibration)
      : target === "buttons" && advancedButtonsCalibration
        ? createButtonsPreset(advancedButtonsCalibration)
        : target === "combined" && advancedCombinedCalibration
          ? createCombinedPreset(advancedCombinedCalibration)
          : null;
  return {
    selectedAdvancedTarget: target,
    activePreset: preset ?? s25PlusOneUi85Preset,
    step: preset ? "imageSelection" : "advancedCalibration",
    calibrationDraft: null,
    ...createResetWorkState(),
    error: null,
  };
}

export function getCalibrationStartState(
  target: AdvancedTarget,
  saved: SavedTargetCalibrations,
): QuickPanelStatePatch {
  return {
    selectedAdvancedTarget: target,
    step: "advancedCalibration",
    calibrationDraft: createInitialCalibrationDraft(target, saved),
    ...createResetWorkState(),
    error: null,
  };
}

export function getAcceptCalibrationResult(
  result: SerializedCalibration,
): QuickPanelStatePatch {
  if (result.target === "controls") {
    return {
      activePreset: createAdvancedPreset(result.calibration),
      advancedCalibration: result.calibration,
      calibrationDraft: null,
      step: "imageSelection",
      ...createResetWorkState(),
      error: null,
    };
  }
  if (result.target === "buttons") {
    return {
      activePreset: createButtonsPreset(result.calibration),
      advancedButtonsCalibration: result.calibration,
      calibrationDraft: null,
      step: "imageSelection",
      ...createResetWorkState(),
      error: null,
    };
  }
  return {
    activePreset: createCombinedPreset(result.calibration),
    advancedCombinedCalibration: result.calibration,
    calibrationDraft: null,
    step: "imageSelection",
    ...createResetWorkState(),
    error: null,
  };
}

export function getImageState(
  image: PickedImage,
  activePreset: QuickPanelPreset,
): QuickPanelStatePatch {
  return {
    image,
    transform: getFitTransform(image, activePreset),
    exports: [],
    exportFailure: null,
    step: "adjustBackground",
    error: null,
  };
}

export function getStartImageProcessingState(): QuickPanelStatePatch {
  return {
    error: null,
    errorKey: null,
    exportFailure: null,
    isProcessingImage: true,
  };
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

export function getCancelImageProcessingState(): QuickPanelStatePatch {
  return { isProcessingImage: false };
}

export function getTransformState(
  transform: ImageTransform,
  image: PickedImage | null,
  activePreset: QuickPanelPreset,
): QuickPanelStatePatch {
  return {
    transform: image ? clampTransform(transform, image, activePreset) : transform,
  };
}

export function getResetFitState(
  image: PickedImage | null,
  activePreset: QuickPanelPreset,
): QuickPanelStatePatch | null {
  return image
    ? {
        transform: getFitTransform(image, activePreset),
        error: null,
        exportFailure: null,
      }
    : null;
}

export function getStartExportState(
  progress: ExportProgress | null = null,
): QuickPanelStatePatch {
  return {
    isExporting: true,
    exportProgress: progress,
    exportFailure: null,
    error: null,
    exports: [],
  };
}

export function getExportProgressState(
  progress: ExportProgress | null,
): QuickPanelStatePatch {
  return { exportProgress: progress };
}

export function getFinishExportState(
  exports: GeneratedExport[],
): QuickPanelStatePatch {
  return {
    isExporting: false,
    exportProgress: null,
    exportFailure: null,
    exports,
    step: "exported",
  };
}

export function getFailExportState(
  message: string,
  failure: ExportFailure | null = null,
): QuickPanelStatePatch {
  return {
    isExporting: false,
    exportProgress: null,
    exportFailure: failure,
    error: message,
  };
}

export function getCancelExportState(): QuickPanelStatePatch {
  return { isExporting: false, exportProgress: null };
}

export function getClearExportFailureState(): QuickPanelStatePatch {
  return { exportFailure: null, error: null };
}

export function getClearImportErrorState(): QuickPanelStatePatch {
  return { errorKey: null };
}
