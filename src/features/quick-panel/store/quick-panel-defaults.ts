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
  GeneratedExport,
  ImageTransform,
  PickedImage,
  QuickPanelPreset,
  QuickPanelStep,
} from "../model/types";
import {
  loadCalibrations,
  loadLastExportedAdvancedTarget,
  loadLastExportedMode,
} from "./calibration-storage";

export interface QuickPanelStateData {
  step: QuickPanelStep;
  lastExportedAdvancedTarget: AdvancedTarget | null;
  advancedCalibration: AdvancedCalibration | null;
  advancedButtonsCalibration: AdvancedButtonsCalibration | null;
  advancedCombinedCalibration: AdvancedCombinedCalibration | null;
  selectedAdvancedTarget: AdvancedTarget | null;
  activePreset: QuickPanelPreset;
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

export function createEmptyQuickPanelStateData(): QuickPanelStateData {
  return {
    step: "landing",
    lastExportedAdvancedTarget: null,
    advancedCalibration: null,
    advancedButtonsCalibration: null,
    advancedCombinedCalibration: null,
    selectedAdvancedTarget: null,
    activePreset: s25PlusOneUi85Preset,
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
    lastExportedAdvancedTarget: loadLastExportedMode() === "advanced" ? loadLastExportedAdvancedTarget() : null,
    advancedCalibration: saved.advancedControls,
    advancedButtonsCalibration: saved.advancedButtons,
    advancedCombinedCalibration: saved.advancedCombined,
  };
}
