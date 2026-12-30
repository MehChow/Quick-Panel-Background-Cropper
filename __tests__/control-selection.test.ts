import { act, renderHook } from "@testing-library/react-native";
import { useCombinedCalibrationScreen } from "@/features/quick-panel/calibration/advanced/combined/hooks/useCombinedCalibrationScreen";
import { useAdvancedCalibrationScreen } from "@/features/quick-panel/calibration/advanced/hooks/useAdvancedCalibrationScreen";
import { createInitialQuickPanelStateData } from "@/features/quick-panel/store/quick-panel-defaults";
import { useQuickPanelStore as store } from "@/features/quick-panel/store/quick-panel-store";
import { loadCalibrations } from "@/features/quick-panel/store/calibration-storage";
import {
  buttonsOnlyBaseline, combinedTargetBaseline, controlsOnlyBaseline,
} from "../test-fixtures/qpbc-baseline-fixtures";

jest.mock("expo-router", () => ({ useRouter: () => ({ back: jest.fn() }) }));

const image = { uri: "file:///screenshot.png", width: 1080, height: 2340 };
const layouts = {
  advancedCalibration: controlsOnlyBaseline,
  advancedButtonsCalibration: buttonsOnlyBaseline,
  advancedCombinedCalibration: combinedTargetBaseline,
};

describe.each(["controls", "combined"] as const)("%s", (target) => {
  const combined = target === "combined";
  const useController = combined ? useCombinedCalibrationScreen : useAdvancedCalibrationScreen;
  const saved = combined ? combinedTargetBaseline : controlsOnlyBaseline;

  beforeEach(() => {
    store.setState({ ...createInitialQuickPanelStateData(), ...layouts });
    const state = store.getState();
    state.selectAdvancedTarget(target);
    state.goToAdvancedCalibration();
    state.setScreenshot(image, saved.outerRect);
  });

  it(`blocks empty ${target}, keeps one Control through Back and skips disabled panels`, async () => {
    const state = store.getState();
    const { result } = await renderHook(() => useController());
    const next = () => act(() => result.current.goForward());
    await next();
    await act(() => state.setEnabledControls([]));
    await next();
    expect(result.current.phase).toBe(combined ? "controlSelection" : "panelSelection");
    expect(result.current.error).toBe("At least one Control is required.");
    await act(() => state.setEnabledControls(["volume"]));
    expect(result.current.error).toBeNull();
    await act(() => result.current.goBack());
    expect(result.current.phase).toBe("outer");
    await next();
    expect(result.current.advancedDraft?.outerRect).toEqual(saved.outerRect);
    expect(result.current.panelItems.filter(({ family }) => family === "control").map(({ id }) => id))
      .toEqual(["volume"]);
    await next();
    if (combined) {
      expect(result.current.phase).toBe("buttonSelection");
      await next();
    }
    expect(result.current.phase).toBe("grid");
    await next();
    expect(result.current.activePanelId).toBe("volume");
  });

  it(`persists disabled ${target} rectangles but excludes them from validation and export`, () => {
    const state = store.getState();
    const overlapping = controlsOnlyBaseline.panels.buttonBox;
    const outside = { ...controlsOnlyBaseline.panels.volume, x: 1081 };
    expect(state.confirmOuterRect()).toBe(true);
    state.setPanel("brightness", overlapping);
    state.setPanel("volume", outside);
    state.setEnabledControls([]);
    expect(state.acceptCalibration(saved.grid)).toBe(false);
    state.setEnabledControls(["buttonBox", "brightness"]);
    expect(state.acceptCalibration(saved.grid)).toBe(false);
    state.setEnabledControls(["buttonBox", "volume"]);
    expect(state.acceptCalibration(saved.grid)).toBe(false);
    state.setEnabledControls(["buttonBox", "mediaPlayer"]);
    state.setPanel("volume", overlapping);
    expect(state.acceptCalibration(saved.grid)).toBe(true);
    const buttons = combined ? combinedTargetBaseline.buttons.map(({ id }) => id) : [];
    expect(store.getState().activePreset.goodLockOrder).toEqual(["buttonBox", "mediaPlayer", ...buttons]);
    const restored = loadCalibrations();
    expect(restored.advancedButtons).toEqual(buttonsOnlyBaseline);
    expect(combined ? restored.advancedControls : restored.advancedCombined)
      .toEqual(combined ? controlsOnlyBaseline : combinedTargetBaseline);
    const panels = combined ? restored.advancedCombined?.controlPanels : restored.advancedControls?.panels;
    expect(panels).toMatchObject({ brightness: overlapping, volume: outside });

    state.goToAdvancedCalibration();
    state.setScreenshot(image, saved.outerRect);
    state.setEnabledControls(["buttonBox", "brightness", "volume"]);
    const reopened = store.getState().calibrationDraft;
    expect(reopened && reopened.target !== "buttons" ? reopened.controlPanels : null)
      .toMatchObject({ brightness: overlapping, volume: outside });
    expect(state.acceptCalibration(saved.grid)).toBe(false);
  });
});
