import {
  getAcceptCalibrationResult,
  getCalibrationStartState,
  getCancelExportState,
  getCancelImageProcessingState,
  getClearExportFailureState,
  getClearImportErrorState,
  getExportProgressState,
  getFailExportState,
  getFinishExportState,
  getStartExportState,
} from "@/features/quick-panel/store/quick-panel-transitions";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import type { AdvancedCombinedCalibration } from "@/features/quick-panel/model/types";

const combinedCalibration: AdvancedCombinedCalibration = {
  screenshotWidth: 200,
  screenshotHeight: 400,
  grid: { columns: 4, rows: 6 },
  outerRect: { x: 0, y: 0, width: 200, height: 400, radius: 0 },
  enabledControls: ["buttonBox"],
  controlPanels: {
    buttonBox: { x: 0, y: 0, width: 40, height: 40, radius: 0 },
    brightness: { x: 0, y: 50, width: 40, height: 40, radius: 0 },
    volume: { x: 0, y: 100, width: 40, height: 40, radius: 0 },
    mediaPlayer: { x: 0, y: 150, width: 40, height: 40, radius: 0 },
  },
  buttons: [{
    id: "button-1",
    label: "Wi-Fi",
    customIconId: null,
    rect: { x: 50, y: 0, width: 40, height: 40, radius: 0 },
  }],
};

describe("quick-panel transitions", () => {
  it.each(["controls", "buttons", "combined"] as const)("requires a screenshot and valid setup for %s", (target) => {
    const store = useQuickPanelStore.getState();
    expect(store.selectAdvancedTarget(target)).toBe(false);
    expect(store.acceptCalibration({ columns: 4, rows: 5 })).toBe(false);
    expect(useQuickPanelStore.getState().step).toBe("advancedCalibration");
  });

  it("tracks export lifecycle state changes", () => {
    const startProgress = { completed: 0, phase: "capturing" as const, total: 4 };
    expect(getStartExportState(startProgress)).toEqual({
      error: null,
      exportFailure: null,
      exportProgress: startProgress,
      exports: [],
      isExporting: true,
    });

    const savingProgress = { completed: 2, phase: "saving" as const, total: 4 };
    expect(getExportProgressState(savingProgress)).toEqual({
      exportProgress: savingProgress,
    });

    expect(
      getFinishExportState([
        {
          fileName: "01-button-box.png",
          id: "buttonBox",
          label: "Button box",
          previewUri: "file:///preview.png",
          uri: "file:///export.png",
        },
      ]),
    ).toEqual({
      exportFailure: null,
      exportProgress: null,
      exports: [
        {
          fileName: "01-button-box.png",
          id: "buttonBox",
          label: "Button box",
          previewUri: "file:///preview.png",
          uri: "file:///export.png",
        },
      ],
      isExporting: false,
      step: "exported",
    });

    const failure = { kind: "galleryPartialWrite" as const, savedCount: 1, totalCount: 4 };
    expect(getFailExportState("Unable to export images.", failure)).toEqual({
      error: "Unable to export images.",
      exportFailure: failure,
      exportProgress: null,
      isExporting: false,
    });

    expect(getCancelExportState()).toEqual({
      exportProgress: null,
      isExporting: false,
    });

    expect(getClearExportFailureState()).toEqual({
      error: null,
      exportFailure: null,
    });

    expect(getClearImportErrorState()).toEqual({
      errorKey: null,
    });

    expect(getCancelImageProcessingState()).toEqual({
      isProcessingImage: false,
    });
  });

  it("clears only isProcessingImage when cancelling image processing via cancelImageProcessing", () => {
    const store = useQuickPanelStore.getState();
    store.startImageProcessing();
    store.setError("Existing error");
    store.cancelImageProcessing();
    expect(useQuickPanelStore.getState()).toMatchObject({
      error: "Existing error",
      isProcessingImage: false,
    });
  });

  it("clears only errorKey when dismissing an import error via clearImportError", () => {
    const store = useQuickPanelStore.getState();
    store.setError("Existing error");
    store.failImageProcessing("Existing error", "errors.unableToProcessImage");
    store.clearImportError();
    expect(useQuickPanelStore.getState()).toMatchObject({
      error: "Existing error",
      errorKey: null,
    });
  });

  it("selects the combined calibration target and preserves its saved geometry", () => {
    expect(
      getCalibrationStartState("combined", {
        advancedCalibration: null,
        advancedButtonsCalibration: null,
        advancedCombinedCalibration: combinedCalibration,
      }),
    ).toMatchObject({
      selectedAdvancedTarget: "combined",
      step: "advancedCalibration",
      calibrationDraft: {
        target: "combined",
        screenshot: null,
        outerRect: combinedCalibration.outerRect,
        enabledControls: combinedCalibration.enabledControls,
        controlPanels: combinedCalibration.controlPanels,
        buttons: combinedCalibration.buttons,
      },
    });
  });

  it("accepts a combined calibration into the image-selection flow", () => {
    expect(
      getAcceptCalibrationResult({ target: "combined", calibration: combinedCalibration }),
    ).toMatchObject({
      activePreset: { id: "one-ui-8-5-combined" },
      advancedCombinedCalibration: combinedCalibration,
      calibrationDraft: null,
      step: "imageSelection",
    });
  });
});
