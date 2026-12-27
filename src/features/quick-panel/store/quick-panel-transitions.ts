import { createAdvancedPreset } from "../calibration/advanced/advanced-geometry";
import { createButtonsPreset } from "../calibration/advanced/buttons-geometry";
import { createCombinedPreset } from "../calibration/advanced/combined/combined-preset";
import { getCalibratedPreset } from "../calibration/shared/calibration-preset";
import { clampTransform, getFitTransform } from "../model/image-placement";
import { translate } from "../model/i18n";
import type { ExportFailure, ExportProgress } from "../model/export-status";
import type {
  AdvancedCalibration,
  AdvancedButtonsCalibration,
  AdvancedCombinedCalibration,
  AdvancedTarget,
  CustomizationMode,
  DefaultCalibration,
  GeneratedExport,
  ImageTransform,
  PanelRect,
  PickedImage,
  QuickPanelPreset,
} from "../model/types";
import { panelIds } from "../model/panel-ids";
import {
  createResetWorkState,
  getPresetForMode,
  type QuickPanelStateData,
} from "./quick-panel-defaults";

type QuickPanelStatePatch = Partial<QuickPanelStateData>;

export function getLandingState(): QuickPanelStatePatch {
  return { step: "landing", selectedMode: null, selectedAdvancedTarget: null, screenshot: null, advancedDraft: null, advancedButtonsDraft: null, advancedCombinedDraft: null, ...createResetWorkState(), error: null };
}

export function getModeSelectionState(): QuickPanelStatePatch {
  return { step: "selectMode", selectedMode: null, selectedAdvancedTarget: null, screenshot: null, advancedDraft: null, advancedButtonsDraft: null, advancedCombinedDraft: null, ...createResetWorkState(), error: null };
}

export function getModeState(
  mode: CustomizationMode,
  defaultCalibration: DefaultCalibration | null,
  advancedCalibration: AdvancedCalibration | null,
  advancedButtonsCalibration: AdvancedButtonsCalibration | null,
  advancedCombinedCalibration: AdvancedCombinedCalibration | null,
  advancedTarget: AdvancedTarget | null,
): QuickPanelStatePatch {
  if (mode !== "advanced" || !advancedTarget) return getModeSelectionState();
  const hasCalibration = advancedTarget === "buttons"
    ? Boolean(advancedButtonsCalibration)
    : advancedTarget === "combined"
      ? Boolean(advancedCombinedCalibration)
      : Boolean(advancedCalibration);
  return {
    selectedMode: mode,
    selectedAdvancedTarget: advancedTarget,
    activePreset: getPresetForMode(mode, defaultCalibration, advancedCalibration, advancedButtonsCalibration, advancedCombinedCalibration, advancedTarget),
    step: hasCalibration ? "imageSelection" : "advancedCalibration",
    screenshot: null,
    calibrationRect: null,
    advancedDraft: null,
    advancedButtonsDraft: null,
    advancedCombinedDraft: null,
    ...createResetWorkState(),
    error: null,
  };
}

export function getAdvancedCalibrationState(
  advancedCalibration: AdvancedCalibration | null,
  advancedTarget: AdvancedTarget = "controls",
): QuickPanelStatePatch {
  return {
    selectedMode: "advanced",
    selectedAdvancedTarget: advancedTarget,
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
    selectedMode: "advanced",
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
    selectedMode: "advanced",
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

export function getAcceptCalibrationResult(rect: PanelRect | null) {
  if (!rect) {
    return { didAccept: false, state: { error: translate("errors.importScreenshotFirst") } satisfies QuickPanelStatePatch };
  }
  const defaultCalibration = { rect };
  return {
    didAccept: true,
    defaultCalibration,
    state: {
      defaultCalibration,
      activePreset: getCalibratedPreset(rect),
      step: "imageSelection",
      screenshot: null,
      calibrationRect: rect,
      ...createResetWorkState(),
      error: null,
    } satisfies QuickPanelStatePatch,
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

export function getStartCustomizingResult(isCalibrated: boolean) {
  return isCalibrated
    ? { didStart: true, state: { step: "imageSelection", ...createResetWorkState(), error: null } satisfies QuickPanelStatePatch }
    : { didStart: false, state: { step: "calibration", error: translate("errors.mustCalibrate") } satisfies QuickPanelStatePatch };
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
