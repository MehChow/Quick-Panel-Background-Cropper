import { create } from "zustand";
import type { ExportFailure, ExportProgress } from "../model/export-status";
import { translate } from "../model/i18n";
import type {
  AdvancedSnapGrid,
  AdvancedTarget,
  ButtonCalibrationItem,
  ControlPanelId,
  GeneratedExport,
  ImageTransform,
  PanelId,
  PanelRect,
  PickedImage,
} from "../model/types";
import {
  confirmCalibrationDraftOuterRect,
  createCalibrationDraftFromScreenshot,
  scaleCalibrationDraftToOuter,
  serializeCalibrationDraft,
  updateCalibrationDraftPanel,
} from "./calibration-draft";
import {
  saveLastExportedAdvancedTarget,
  saveLastExportedMode,
  saveTargetCalibrations,
} from "./calibration-storage";
import {
  createEmptyQuickPanelStateData,
  createInitialQuickPanelStateData,
  type QuickPanelStateData,
} from "./quick-panel-defaults";
import {
  getAcceptCalibrationResult,
  getCalibrationStartState,
  getCancelExportState,
  getCancelImageProcessingState,
  getClearExportFailureState,
  getClearImportErrorState,
  getExportProgressState,
  getFailExportState,
  getFailImageProcessingState,
  getFinishExportState,
  getFinishImageProcessingState,
  getImageState,
  getLandingState,
  getModeSelectionState,
  getResetFitState,
  getStartExportState,
  getStartImageProcessingState,
  getTargetState,
  getTransformState,
} from "./quick-panel-transitions";

export interface QuickPanelState extends QuickPanelStateData {
  hydrateFromStorage: () => void;
  goToLanding: () => void;
  goToModeSelection: () => void;
  selectAdvancedTarget: (target: AdvancedTarget) => boolean;
  goToAdvancedCalibration: () => void;
  setError: (error: string | null) => void;
  setScreenshot: (screenshot: PickedImage, suggestedOuter: PanelRect) => void;
  setOuterRect: (rect: PanelRect) => void;
  confirmOuterRect: () => boolean;
  setEnabledControls: (enabledControls: ControlPanelId[]) => void;
  setButtons: (buttons: ButtonCalibrationItem[]) => void;
  setPanel: (id: PanelId, rect: PanelRect) => void;
  acceptCalibration: (grid: AdvancedSnapGrid) => boolean;
  startImageProcessing: () => void;
  finishImageProcessing: (image: PickedImage) => void;
  failImageProcessing: (message: string | null, errorKey: string | null) => void;
  cancelImageProcessing: () => void;
  setImage: (image: PickedImage) => void;
  setTransform: (transform: ImageTransform) => void;
  resetFit: () => void;
  startExport: (progress?: ExportProgress | null) => void;
  setExportProgress: (progress: ExportProgress | null) => void;
  finishExport: (exports: GeneratedExport[]) => void;
  failExport: (message: string, failure?: ExportFailure | null) => void;
  cancelExport: () => void;
  clearExportFailure: () => void;
  clearImportError: () => void;
}

const initialState = createEmptyQuickPanelStateData();

export const useQuickPanelStore = create<QuickPanelState>((set, get) => ({
  ...initialState,
  hydrateFromStorage: () => set(createInitialQuickPanelStateData()),
  goToLanding: () => set(getLandingState()),
  goToModeSelection: () => set(getModeSelectionState()),
  selectAdvancedTarget: (target) => {
    const next = getTargetState(target, get());
    set(next);
    return next.step === "imageSelection";
  },
  goToAdvancedCalibration: () => {
    const state = get();
    set(
      getCalibrationStartState(state.selectedAdvancedTarget ?? "controls", state),
    );
  },
  setError: (error) => set({ error }),
  setScreenshot: (screenshot, suggestedOuter) =>
    set((state) => {
      const target =
        state.selectedAdvancedTarget ??
        state.calibrationDraft?.target ??
        "controls";
      return {
        calibrationDraft: createCalibrationDraftFromScreenshot(
          target,
          screenshot,
          suggestedOuter,
          state,
        ),
        error: null,
      };
    }),
  setOuterRect: (outerRect) =>
    set((state) => ({
      calibrationDraft: state.calibrationDraft
        ? scaleCalibrationDraftToOuter(state.calibrationDraft, outerRect)
        : null,
      error: null,
    })),
  confirmOuterRect: () => {
    const nextDraft = confirmCalibrationDraftOuterRect(get().calibrationDraft);
    if (!nextDraft) {
      set({ error: translate("errors.confirmOuterFirst"), errorKey: null });
      return false;
    }
    set({ calibrationDraft: nextDraft, error: null, errorKey: null });
    return true;
  },
  setEnabledControls: (enabledControls) =>
    set((state) => {
      const draft = state.calibrationDraft;
      return {
        calibrationDraft:
          draft && draft.target !== "buttons"
            ? { ...draft, enabledControls }
            : draft,
        error:
          enabledControls.length > 0 ? null : translate("errors.selectControl"),
        errorKey: null,
      };
    }),
  setButtons: (buttons) =>
    set((state) => {
      const draft = state.calibrationDraft;
      const target = draft?.target ?? state.selectedAdvancedTarget ?? "buttons";
      return {
        calibrationDraft:
          draft && draft.target !== "controls" ? { ...draft, buttons } : draft,
        error:
          buttons.length > 0
            ? null
            : translate(
                target === "combined"
                  ? "errors.selectCombinedButton"
                  : "errors.selectAdvancedButton",
              ),
        errorKey: null,
      };
    }),
  setPanel: (id, rect) =>
    set((state) => {
      const nextDraft = updateCalibrationDraftPanel(
        state.calibrationDraft,
        id,
        rect,
      );
      if (nextDraft === state.calibrationDraft) {
        return state;
      }
      return { calibrationDraft: nextDraft, error: null };
    }),
  acceptCalibration: (grid) => {
    const state = get();
    const result = serializeCalibrationDraft(
      state.calibrationDraft,
      grid,
      state.selectedAdvancedTarget ?? "controls",
    );
    if (!result.ok) {
      set({ error: translate(result.errorKey) });
      return false;
    }
    saveTargetCalibrations({
      advancedControls:
        result.target === "controls"
          ? result.calibration
          : state.advancedCalibration,
      advancedButtons:
        result.target === "buttons"
          ? result.calibration
          : state.advancedButtonsCalibration,
      advancedCombined:
        result.target === "combined"
          ? result.calibration
          : state.advancedCombinedCalibration,
    });
    set(getAcceptCalibrationResult(result));
    return true;
  },
  startImageProcessing: () => set(getStartImageProcessingState()),
  finishImageProcessing: (image) =>
    set(getFinishImageProcessingState(image, get().activePreset)),
  failImageProcessing: (message, errorKey) =>
    set(getFailImageProcessingState(message, errorKey)),
  cancelImageProcessing: () => set(getCancelImageProcessingState()),
  setImage: (image) => set(getImageState(image, get().activePreset)),
  setTransform: (transform) =>
    set(getTransformState(transform, get().image, get().activePreset)),
  resetFit: () => {
    const nextState = getResetFitState(get().image, get().activePreset);
    if (nextState) set(nextState);
  },
  startExport: (progress = null) => set(getStartExportState(progress)),
  setExportProgress: (progress) => set(getExportProgressState(progress)),
  finishExport: (exports) => {
    const { selectedAdvancedTarget } = get();
    const result = getFinishExportState(exports);
    if (!exports.length || !selectedAdvancedTarget) {
      set(result);
      return;
    }
    saveLastExportedAdvancedTarget(selectedAdvancedTarget);
    saveLastExportedMode("advanced");
    set({
      ...result,
      lastExportedAdvancedTarget: selectedAdvancedTarget,
    });
  },
  failExport: (message, failure = null) =>
    set(getFailExportState(message, failure)),
  cancelExport: () => set(getCancelExportState()),
  clearExportFailure: () => set(getClearExportFailureState()),
  clearImportError: () => set(getClearImportErrorState()),
}));
