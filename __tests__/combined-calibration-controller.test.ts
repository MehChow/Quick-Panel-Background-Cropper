import { act, render } from "@testing-library/react-native";
import { useCombinedCalibrationScreen } from "@/features/quick-panel/calibration/advanced/combined/hooks/useCombinedCalibrationScreen";
import { pickImageFromLibrary } from "@/features/quick-panel/image-import/pick-image-from-library";
import { createInitialQuickPanelStateData } from "@/features/quick-panel/store/quick-panel-defaults";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import { BackHandler } from "react-native";
import { createElement } from "react";

const mockBack = jest.fn();
const mockDismissTo = jest.fn();
const mockTrack = jest.fn();
const mockRelease = jest.fn();

jest.mock("expo-router", () => ({
  useRouter: () => ({ back: mockBack, dismissTo: mockDismissTo }),
}));

jest.mock("@/features/quick-panel/image-import/pick-image-from-library", () => ({
  pickImageFromLibrary: jest.fn(),
}));

jest.mock("@/features/quick-panel/cache/useOwnedImageCache", () => ({
  useOwnedImageCache: () => ({ release: mockRelease, track: mockTrack }),
}));

type HookWindow = typeof globalThis & {
  __combinedCalibrationHook?: ReturnType<typeof useCombinedCalibrationScreen>;
  __mmkvStore?: Map<string, boolean | string>;
};

function HookProbe() {
  const hook = useCombinedCalibrationScreen();
  (globalThis as HookWindow).__combinedCalibrationHook = hook;
  return null;
}

function getHook() {
  return (globalThis as HookWindow).__combinedCalibrationHook!;
}

const screenshot = {
  ownedCacheUris: ["file:///cache/ImagePicker/quick-panel.png"],
  uri: "file:///quick-panel.png",
  width: 200,
  height: 400,
};

describe("combined calibration controller", () => {
  beforeEach(() => {
    useQuickPanelStore.setState(createInitialQuickPanelStateData());
    useQuickPanelStore.getState().selectAdvancedTarget("combined");
    mockBack.mockClear();
    mockDismissTo.mockClear();
    mockTrack.mockClear();
    mockRelease.mockClear();
    (pickImageFromLibrary as jest.Mock).mockResolvedValue(screenshot);
  });

  afterEach(() => {
    delete (globalThis as HookWindow).__combinedCalibrationHook;
  });

  it("follows the combined setup phases and clamps grid values", async () => {
    await render(createElement(HookProbe));

    expect(getHook().phase).toBe("outer");
    await act(async () => {
      await getHook().importScreenshot();
    });
    expect(mockTrack).toHaveBeenCalledWith(screenshot);
    await act(() => getHook().goForward());
    expect(getHook().phase).toBe("controlSelection");

    await act(() => {
      getHook().setColumns(0);
      getHook().setRows(9);
    });
    expect(getHook().grid).toEqual({ columns: 1, rows: 8 });

    await act(() => {
      getHook().setCombinedEnabledControls(["buttonBox"]);
    });
    await act(() => getHook().goForward());
    expect(getHook().phase).toBe("buttonSelection");
    await act(() => {
      getHook().setCombinedButtons([
        {
          id: "button-1",
          label: "Wi-Fi",
          customIconId: null,
          rect: { x: 50, y: 100, width: 40, height: 40, radius: 0 },
        },
      ]);
    });
    await act(() => getHook().goForward());
    expect(getHook().phase).toBe("grid");
  });

  it("leaves immediately on the outer phase and guards later phases", async () => {
    await render(createElement(HookProbe));
    await act(async () => {
      await getHook().importScreenshot();
    });

    await act(() => getHook().requestLeaveCalibration());
    expect(mockBack).toHaveBeenCalledTimes(1);
    expect(getHook().isLeaveDialogOpen).toBe(false);

    await render(createElement(HookProbe));
    await act(async () => getHook().importScreenshot());
    await act(() => getHook().goForward());
    await act(() => getHook().requestLeaveCalibration());
    expect(mockBack).toHaveBeenCalledTimes(1);
    expect(getHook().isLeaveDialogOpen).toBe(true);
  });

  it("shares and persists the global snap sensitivity preference", async () => {
    await render(createElement(HookProbe));

    expect(getHook().snapSensitivity).toBe("balanced");
    await act(() => getHook().setSnapSensitivity("strong"));

    expect(getHook().snapSensitivity).toBe("strong");
    expect(
      (globalThis as HookWindow).__mmkvStore?.get("quick-panel.snap-sensitivity"),
    ).toBe("strong");
  });

  it("keeps Combined Next blocked until the active rectangle commits", async () => {
    await render(createElement(HookProbe));
    await act(async () => getHook().importScreenshot());
    await act(() => getHook().goForward());
    await act(() => getHook().setCombinedEnabledControls(["buttonBox", "brightness"]));
    await act(() => getHook().goForward());
    await act(() => getHook().setCombinedButtons([{
      id: "button-1",
      label: "Wi-Fi",
      customIconId: null,
      rect: { x: 150, y: 200, width: 40, height: 40, radius: 0 },
    }]));
    await act(() => getHook().goForward());
    await act(() => getHook().goForward());
    expect(getHook().phase).toBe("buttonBox");

    const initialDraft = useQuickPanelStore.getState().calibrationDraft;
    const initialButtonBox = initialDraft?.target === "combined" ? initialDraft.controlPanels?.buttonBox : undefined;
    await act(() => getHook().beginPanelGesture("buttonBox", 1));
    await act(() => getHook().goForward());
    expect(getHook().phase).toBe("buttonBox");

    const finalRect = { ...initialButtonBox! };
    await act(() => getHook().commitPanelGesture("buttonBox", 1, finalRect));
    await act(() => getHook().goForward());
    expect(getHook().phase).toBe("brightness");
    const committedDraft = useQuickPanelStore.getState().calibrationDraft;
    expect(committedDraft?.target === "combined" ? committedDraft.controlPanels?.buttonBox : null).toEqual(finalRect);

    await act(() => getHook().commitPanelGesture("buttonBox", 1, {
      ...finalRect,
      x: 100,
    }));
    const afterStaleDraft = useQuickPanelStore.getState().calibrationDraft;
    expect(afterStaleDraft?.target === "combined" ? afterStaleDraft.controlPanels?.buttonBox : null).toEqual(finalRect);
  });
});
