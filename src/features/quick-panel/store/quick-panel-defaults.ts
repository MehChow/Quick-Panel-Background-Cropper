import { createAdvancedPreset } from "../calibration/advanced/advanced-geometry";
import { createButtonsPreset } from "../calibration/advanced/buttons-geometry";
import { createCombinedPreset } from "../calibration/advanced/combined/combined-preset";
import { getCalibratedPreset } from "../calibration/shared/calibration-preset";
import { s25PlusOneUi85Preset } from "../model/preset";
import type { ExportFailure, ExportProgress } from "../model/export-status";
import type {
  AdvancedCalibration,
  AdvancedButtonsCalibration,
  AdvancedButtonsDraft,
  AdvancedCombinedCalibration,
  AdvancedCombinedDraft,
  AdvancedTarget,
  AdvancedCalibrationDraft,
  CustomizationMode,
  DefaultCalibration,
  GeneratedExport,
  ImageTransform,
  PanelRect,
  PickedImage,
  QuickPanelPreset,
  QuickPanelStep,
} from "../model/types";
import {
  loadCalibrations,
  loadLastExportedAdvancedTarget,
  loadLastExportedMode,
} from "./storage";

export interface QuickPanelStateData {
  step: QuickPanelStep;
  selectedMode: CustomizationMode | null;
  lastExportedMode: CustomizationMode | null;
  lastExportedAdvancedTarget: AdvancedTarget | null;
  defaultCalibration: DefaultCalibration | null;
  advancedCalibration: AdvancedCalibration | null;
  advancedButtonsCalibration: AdvancedButtonsCalibration | null;
  advancedCombinedCalibration: AdvancedCombinedCalibration | null;
  selectedAdvancedTarget: AdvancedTarget | null;
  activePreset: QuickPanelPreset;
  screenshot: PickedImage | null;
  calibrationRect: PanelRect | null;
  advancedDraft: AdvancedCalibrationDraft | null;
  advancedButtonsDraft: AdvancedButtonsDraft | null;
  advancedCombinedDraft: AdvancedCombinedDraft | null;
  image: PickedImage | null;
  transform: ImageTransform;
  exports: GeneratedExport[];
  exportProgress: ExportProgress | null;
  exportFailure: ExportFailure | null;
  isExporting: boolean;
  isProcessingImage: boolean;
  errorKey: string | null;
  error: string | null;
}

export function createEmptyTransform(): ImageTransform {
  return { x: 0, y: 0, scale: 1 };
}

export function createResetWorkState() {
  return {
    image: null,
    transform: createEmptyTransform(),
    exports: [] as GeneratedExport[],
    exportProgress: null,
    exportFailure: null,
    isExporting: false,
    isProcessingImage: false,
    errorKey: null,
  };
}

export function getPresetForMode(
  mode: CustomizationMode,
  defaultCalibration: DefaultCalibration | null,
  advancedCalibration: AdvancedCalibration | null,
  advancedButtonsCalibration: AdvancedButtonsCalibration | null,
  advancedCombinedCalibration: AdvancedCombinedCalibration | null,
  advancedTarget: AdvancedTarget | null,
) {
  if (mode === "advanced" && advancedTarget === "controls" && advancedCalibration) {
    return createAdvancedPreset(advancedCalibration);
  }
  if (mode === "advanced" && advancedTarget === "buttons" && advancedButtonsCalibration) {
    return createButtonsPreset(advancedButtonsCalibration);
  }
  if (mode === "advanced" && advancedTarget === "combined" && advancedCombinedCalibration) {
    return createCombinedPreset(advancedCombinedCalibration);
  }
  if (mode === "default" && defaultCalibration) {
    return getCalibratedPreset(defaultCalibration.rect);
  }
  return s25PlusOneUi85Preset;
}

export function createEmptyQuickPanelStateData(): QuickPanelStateData {
  return {
    step: "landing",
    selectedMode: null,
    lastExportedMode: null,
    lastExportedAdvancedTarget: null,
    defaultCalibration: null,
    advancedCalibration: null,
    advancedButtonsCalibration: null,
    advancedCombinedCalibration: null,
    selectedAdvancedTarget: null,
    activePreset: s25PlusOneUi85Preset,
    screenshot: null,
    calibrationRect: null,
    advancedDraft: null,
    advancedButtonsDraft: null,
    advancedCombinedDraft: null,
    image: null,
    transform: createEmptyTransform(),
    exports: [],
    exportProgress: null,
    exportFailure: null,
    isExporting: false,
    isProcessingImage: false,
    errorKey: null,
    error: null,
  };
}

export function createInitialQuickPanelStateData(): QuickPanelStateData {
  const saved = loadCalibrations();
  return {
    ...createEmptyQuickPanelStateData(),
    lastExportedMode: loadLastExportedMode(),
    lastExportedAdvancedTarget: loadLastExportedAdvancedTarget(),
    defaultCalibration: saved.default,
    advancedCalibration: saved.advancedControls,
    advancedButtonsCalibration: saved.advancedButtons,
    advancedCombinedCalibration: saved.advancedCombined,
  };
}
