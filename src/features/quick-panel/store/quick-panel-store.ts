import { validOuterRect } from "../calibration/shared/calibration-rect";
import { create } from "zustand";
import {
  getInitialAdvancedPanels,
  scaleControlPanelsToOuter,
  scalePanelsToOuter,
} from "../calibration/advanced/advanced-geometry";
import type { ExportFailure, ExportProgress } from "../model/export-status";
import type {
  AdvancedButtonsDraft,
  AdvancedSnapGrid,
  AdvancedTarget,
  ButtonCalibrationItem,
  ControlPanelId,
  GeneratedExport,
  ImageTransform,
  PanelRect,
  PickedImage,
} from "../model/types";
import { translate } from "../model/i18n";
import {
  createEmptyQuickPanelStateData,
  createInitialQuickPanelStateData,
  type QuickPanelStateData,
} from "./quick-panel-defaults";
import {
  getAcceptAdvancedCalibrationResult,
  getAcceptAdvancedButtonsCalibrationResult,
  getAcceptAdvancedCombinedCalibrationResult,
  getAcceptCalibrationResult,
  getAdvancedButtonsCalibrationState,
  getAdvancedCombinedCalibrationState,
  getAdvancedCalibrationState,
  getCancelExportState,
  getClearExportFailureState,
  getExportProgressState,
  getFailExportState,
  getFinishExportState,
  getImageState,
  getFinishImageProcessingState,
  getFailImageProcessingState,
  getLandingState,
  getModeSelectionState,
  getModeState,
  getResetFitState,
  getStartImageProcessingState,
  getStartExportState,
  getTransformState,
} from "./quick-panel-transitions";
import {
  saveCalibrations,
  saveLastExportedAdvancedTarget,
  saveLastExportedMode,
} from "./storage";
import {
  createAdvancedCombinedDraft,
  getCombinedCalibrationFromDraft,
  initializeCombinedControlPanels,
  scaleCombinedDraftToOuter,
} from "../calibration/advanced/combined/combined-calibration-state";
import {
  createAdvancedButtonsDraft,
  createAdvancedDraft,
  getButtonsCalibrationFromDraft,
  getCalibrationFromDraft,
} from "./advanced-calibration-state";

export interface QuickPanelState extends QuickPanelStateData {
  hydrateFromStorage: () => void;
  goToLanding: () => void;
  goToModeSelection: () => void;
  selectAdvancedTarget: (target: AdvancedTarget) => boolean;
  goToAdvancedCalibration: () => void;
  setError: (error: string | null) => void;
  setScreenshot: (screenshot: PickedImage, rect: PanelRect) => void;
  setCalibrationRect: (rect: PanelRect) => void;
  acceptCalibration: () => boolean;
  setAdvancedScreenshot: (screenshot: PickedImage, suggestedOuter: PanelRect) => void;
  setAdvancedOuterRect: (rect: PanelRect) => void;
  confirmAdvancedOuterRect: () => boolean;
  setAdvancedEnabledPanels: (enabledPanels: ControlPanelId[]) => void;
  setAdvancedPanel: (id: ControlPanelId, rect: PanelRect) => void;
  setAdvancedButtons: (buttons: ButtonCalibrationItem[]) => void;
  setAdvancedButtonPanel: (id: ButtonCalibrationItem["id"], rect: PanelRect) => void;
  acceptAdvancedCalibration: (grid: AdvancedSnapGrid) => boolean;
  setCombinedScreenshot: (screenshot: PickedImage, suggestedOuter: PanelRect) => void;
  setCombinedOuterRect: (rect: PanelRect) => void;
  confirmCombinedOuterRect: () => boolean;
  setCombinedEnabledControls: (ids: ControlPanelId[]) => void;
  setCombinedButtons: (buttons: ButtonCalibrationItem[]) => void;
  setCombinedPanel: (id: ControlPanelId | ButtonCalibrationItem["id"], rect: PanelRect) => void;
  acceptCombinedCalibration: (grid: AdvancedSnapGrid) => boolean;
  startImageProcessing: () => void;
  finishImageProcessing: (image: PickedImage) => void;
  failImageProcessing: (message: string | null, errorKey: string | null) => void;
  setImage: (image: PickedImage) => void;
  setTransform: (transform: ImageTransform) => void;
  resetFit: () => void;
  startExport: (progress?: ExportProgress | null) => void;
  setExportProgress: (progress: ExportProgress | null) => void;
  finishExport: (exports: GeneratedExport[]) => void;
  failExport: (message: string, failure?: ExportFailure | null) => void;
  cancelExport: () => void;
  clearExportFailure: () => void;
}

const initialState = createEmptyQuickPanelStateData();

export const useQuickPanelStore = create<QuickPanelState>((set, get) => ({
  ...initialState,
  hydrateFromStorage: () => set(createInitialQuickPanelStateData()),
  goToLanding: () => set(getLandingState()),
  goToModeSelection: () => set(getModeSelectionState()),
  selectAdvancedTarget: (target) => {
    const state = get();
    const next = getModeState(
      "advanced", state.defaultCalibration, state.advancedCalibration,
      state.advancedButtonsCalibration, state.advancedCombinedCalibration, target,
    );
    set(next);
    return next.step === "imageSelection";
  },
  goToAdvancedCalibration: () => {
    const state = get();
    set(state.selectedAdvancedTarget === "buttons"
      ? getAdvancedButtonsCalibrationState(state.advancedButtonsCalibration)
      : state.selectedAdvancedTarget === "combined"
        ? getAdvancedCombinedCalibrationState(state.advancedCombinedCalibration)
        : getAdvancedCalibrationState(state.advancedCalibration, "controls"));
  },
  setError: (error) => set({ error }),
  setScreenshot: (screenshot, rect) => set({ screenshot, calibrationRect: rect, error: null }),
  setCalibrationRect: (rect) => set({ calibrationRect: rect, error: null }),
  acceptCalibration: () => {
    const result = getAcceptCalibrationResult(get().calibrationRect);
    if (!result.didAccept || !result.defaultCalibration) {
      set(result.state);
      return false;
    }
    const state = get();
    saveCalibrations({
      default: result.defaultCalibration,
      advancedControls: state.advancedCalibration,
      advancedButtons: state.advancedButtonsCalibration,
      advancedCombined: state.advancedCombinedCalibration,
    });
    set(result.state);
    return true;
  },
  setAdvancedScreenshot: (screenshot, suggestedOuter) => set((state) => state.selectedAdvancedTarget === "buttons"
    ? {
        advancedButtonsDraft: createAdvancedButtonsDraft(screenshot, suggestedOuter, state.advancedButtonsCalibration),
        error: null,
      }
    : {
        advancedDraft: createAdvancedDraft(screenshot, suggestedOuter, state.advancedCalibration),
        error: null,
      }),
  setAdvancedOuterRect: (outerRect) => set((state) => {
    if (state.selectedAdvancedTarget === "buttons") {
      const draft = state.advancedButtonsDraft;
      return {
        advancedButtonsDraft: draft ? {
          ...draft,
          outerRect,
          buttons: draft.outerRect
            ? scaleButtonRects(draft, draft.outerRect, outerRect)
            : draft.buttons,
        } : null,
        error: null,
      };
    }
    const draft = state.advancedDraft;
    return {
      advancedDraft: draft ? {
        ...draft,
        outerRect,
        panels: draft.outerRect && draft.panels
          ? scaleControlPanelsToOuter(draft.panels, draft.outerRect, outerRect)
          : draft.panels,
      } : null,
      error: null,
    };
  }),
  confirmAdvancedOuterRect: () => {
    const state = get();
    const draft = state.selectedAdvancedTarget === "buttons" ? state.advancedButtonsDraft : state.advancedDraft;
    if (!draft || !validOuterRect(draft.outerRect, draft.screenshot)) {
      set({ error: translate("errors.confirmOuterFirst"), errorKey: null });
      return false;
    }
    const clearError = { error: null, errorKey: null };
    set("panels" in draft ? {
      ...clearError,
      advancedDraft: { ...draft, panels: draft.panels ?? getInitialAdvancedPanels(draft.outerRect) },
    } : clearError);
    return true;
  },
  setAdvancedEnabledPanels: (enabledPanels) => set((state) => ({
    advancedDraft: state.advancedDraft
      ? { ...state.advancedDraft, enabledPanels }
      : null,
    error: enabledPanels.length > 0 ? null : translate("errors.selectControl"),
    errorKey: null,
  })),
  setAdvancedPanel: (id, rect) => set((state) => ({
    advancedDraft: state.advancedDraft?.panels && state.advancedDraft.enabledPanels.includes(id)
      ? {
          ...state.advancedDraft,
          panels: { ...state.advancedDraft.panels, [id]: rect },
        }
      : state.advancedDraft,
    error: null,
  })),
  setAdvancedButtons: (buttons) => set((state) => ({
    advancedButtonsDraft: state.advancedButtonsDraft
      ? { ...state.advancedButtonsDraft, buttons }
      : null,
    error: buttons.length > 0 ? null : translate("errors.selectAdvancedButton"),
  })),
  setAdvancedButtonPanel: (id, rect) => set((state) => ({
    advancedButtonsDraft: state.advancedButtonsDraft
      ? {
          ...state.advancedButtonsDraft,
          buttons: state.advancedButtonsDraft.buttons.map((button) =>
            button.id === id ? { ...button, rect } : button,
          ),
        }
      : null,
    error: null,
  })),
  setCombinedScreenshot: (screenshot, suggestedOuter) => set((state) => ({
    advancedCombinedDraft: createAdvancedCombinedDraft(
      screenshot,
      suggestedOuter,
      state.advancedCombinedCalibration,
    ),
    error: null,
  })),
  setCombinedOuterRect: (outerRect) => set((state) => ({
    advancedCombinedDraft: state.advancedCombinedDraft
      ? scaleCombinedDraftToOuter(state.advancedCombinedDraft, outerRect)
      : null,
    error: null,
  })),
  confirmCombinedOuterRect: () => {
    const draft = get().advancedCombinedDraft;
    if (!draft || !validOuterRect(draft.outerRect, draft.screenshot)) {
      set({ error: translate("errors.confirmOuterFirst"), errorKey: null });
      return false;
    }
    set({ advancedCombinedDraft: initializeCombinedControlPanels(draft), error: null, errorKey: null });
    return true;
  },
  setCombinedEnabledControls: (ids) => set((state) => ({
    advancedCombinedDraft: state.advancedCombinedDraft
      ? { ...state.advancedCombinedDraft, enabledControls: ids }
      : null,
    error: ids.length > 0 ? null : translate("errors.selectControl"),
    errorKey: null,
  })),
  setCombinedButtons: (buttons) => set((state) => ({
    advancedCombinedDraft: state.advancedCombinedDraft
      ? { ...state.advancedCombinedDraft, buttons }
      : null,
    error: buttons.length > 0 ? null : translate("errors.selectCombinedButton"),
  })),
  setCombinedPanel: (id, rect) => set((state) => {
    const draft = state.advancedCombinedDraft;
    if (!draft) {
      return state;
    }
    if (draft.enabledControls.includes(id as ControlPanelId) && draft.controlPanels) {
      return {
        advancedCombinedDraft: {
          ...draft,
          controlPanels: { ...draft.controlPanels, [id]: rect },
        },
        error: null,
      };
    }
    if (draft.buttons.some((button) => button.id === id)) {
      return {
        advancedCombinedDraft: {
          ...draft,
          buttons: draft.buttons.map((button) =>
            button.id === id ? { ...button, rect } : button,
          ),
        },
        error: null,
      };
    }
    return state;
  }),
  acceptAdvancedCalibration: (grid) => {
    const state = get();
    if (state.selectedAdvancedTarget === "buttons") {
      const calibration = getButtonsCalibrationFromDraft(
        state.advancedButtonsDraft,
        grid,
      );
      if (!calibration) {
        set({ error: translate("errors.invalidAdvancedPanels") });
        return false;
      }
      saveCalibrations({
        default: state.defaultCalibration,
        advancedControls: state.advancedCalibration,
        advancedButtons: calibration,
        advancedCombined: state.advancedCombinedCalibration,
      });
      set(getAcceptAdvancedButtonsCalibrationResult(calibration));
      return true;
    }
    const calibration = getCalibrationFromDraft(
      state.advancedDraft,
      grid,
    );
    if (!calibration) {
      set({ error: translate("errors.invalidAdvancedPanels") });
      return false;
    }
    saveCalibrations({
      default: state.defaultCalibration,
      advancedControls: calibration,
      advancedButtons: state.advancedButtonsCalibration,
      advancedCombined: state.advancedCombinedCalibration,
    });
    set(getAcceptAdvancedCalibrationResult(calibration));
    return true;
  },
  acceptCombinedCalibration: (grid) => {
    const state = get();
    const draft = state.advancedCombinedDraft;
    if (!draft || draft.enabledControls.length === 0) {
      set({ error: translate("errors.selectControl") });
      return false;
    }
    if (draft.buttons.length === 0) {
      set({ error: translate("errors.selectCombinedButton") });
      return false;
    }
    const calibration = getCombinedCalibrationFromDraft(draft, grid);
    if (!calibration) {
      set({ error: translate("errors.invalidCombinedPanels") });
      return false;
    }
    saveCalibrations({
      default: state.defaultCalibration,
      advancedControls: state.advancedCalibration,
      advancedButtons: state.advancedButtonsCalibration,
      advancedCombined: calibration,
    });
    set(getAcceptAdvancedCombinedCalibrationResult(calibration));
    return true;
  },
  startImageProcessing: () => set(getStartImageProcessingState()),
  finishImageProcessing: (image) =>
    set(getFinishImageProcessingState(image, get().activePreset)),
  failImageProcessing: (message, errorKey) =>
    set(getFailImageProcessingState(message, errorKey)),
  setImage: (image) => set(getImageState(image, get().activePreset)),
  setTransform: (transform) => set(getTransformState(transform, get().image, get().activePreset)),
  resetFit: () => {
    const nextState = getResetFitState(get().image, get().activePreset);
    if (nextState) set(nextState);
  },
  startExport: (progress = null) => set(getStartExportState(progress)),
  setExportProgress: (progress) => set(getExportProgressState(progress)),
  finishExport: (exports) => {
    const { selectedAdvancedTarget, selectedMode } = get();
    const result = getFinishExportState(exports);
    if (!exports.length || selectedMode !== "advanced" || !selectedAdvancedTarget) {
      set(result);
      return;
    }
    saveLastExportedAdvancedTarget(selectedAdvancedTarget);
    saveLastExportedMode(selectedMode);
    set({
      ...result,
      lastExportedAdvancedTarget: selectedAdvancedTarget,
      lastExportedMode: selectedMode,
    });
  },
  failExport: (message, failure = null) => set(getFailExportState(message, failure)),
  cancelExport: () => set(getCancelExportState()),
  clearExportFailure: () => set(getClearExportFailureState()),
}));

function scaleButtonRects(
  draft: AdvancedButtonsDraft,
  sourceOuter: PanelRect,
  targetOuter: PanelRect,
): ButtonCalibrationItem[] {
  const scaled = scalePanelsToOuter(
    Object.fromEntries(draft.buttons.map((button) => [button.id, button.rect])),
    sourceOuter,
    targetOuter,
  );
  return draft.buttons.map((button) => ({ ...button, rect: scaled[button.id] ?? button.rect }));
}
