import { act, render } from "@testing-library/react-native";
import { useAdvancedCalibrationScreen } from "@/features/quick-panel/calibration/advanced/hooks/useAdvancedCalibrationScreen";
import { pickImageFromLibrary } from "@/features/quick-panel/image-import/pick-image-from-library";
import { createInitialQuickPanelStateData } from "@/features/quick-panel/store/quick-panel-defaults";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import { BackHandler } from "react-native";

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
  __advancedCalibrationHook?: ReturnType<typeof useAdvancedCalibrationScreen>;
  __mmkvStore?: Map<string, boolean | string>;
};

function HookProbe() {
  const hook = useAdvancedCalibrationScreen();
  (globalThis as HookWindow).__advancedCalibrationHook = hook;
  return null;
}

function getHook() {
  return (globalThis as HookWindow).__advancedCalibrationHook!;
}

const screenshot = {
  ownedCacheUris: ["file:///cache/ImagePicker/quick-panel.png"],
  uri: "file:///quick-panel.png",
  width: 1000,
  height: 2000,
};

describe("advanced calibration leave guard", () => {
  beforeEach(() => {
    useQuickPanelStore.setState(createInitialQuickPanelStateData());
    mockBack.mockClear();
    mockDismissTo.mockClear();
    mockTrack.mockClear();
    mockRelease.mockClear();
    (pickImageFromLibrary as jest.Mock).mockResolvedValue(screenshot);
  });

  afterEach(() => {
    delete (globalThis as HookWindow).__advancedCalibrationHook;
  });

  it("leaves on the outer step, then opens the dialog after the green rect is confirmed", async () => {
    const firstVisit = await render(<HookProbe />);

    await act(async () => {
      await getHook().importScreenshot();
    });

    await act(() => {
      getHook().requestLeaveCalibration();
    });

    expect(mockBack).toHaveBeenCalledTimes(1);
    expect(mockTrack).toHaveBeenCalledWith(screenshot);
    expect(getHook().isLeaveDialogOpen).toBe(false);
    await firstVisit.unmount();
    mockBack.mockClear();
    await render(<HookProbe />);
    await act(async () => getHook().importScreenshot());

    await act(() => {
      getHook().goForward();
    });

    await act(() => {
      getHook().requestLeaveCalibration();
    });

    expect(mockBack).not.toHaveBeenCalled();
    expect(getHook().isLeaveDialogOpen).toBe(true);
  });

  it("keeps one hardware-back subscription across draft rerenders", async () => {
    const remove = jest.fn();
    const addEventListener = jest
      .spyOn(BackHandler, "addEventListener")
      .mockReturnValue({ remove });
    const screen = await render(<HookProbe />);

    await act(async () => {
      await getHook().importScreenshot();
    });
    await act(() => {
      getHook().goForward();
      getHook().setRows(4);
      getHook().setColumns(3);
    });

    expect(addEventListener).toHaveBeenCalledTimes(1);
    expect(remove).not.toHaveBeenCalled();

    await screen.unmount();
    expect(remove).toHaveBeenCalledTimes(1);
    addEventListener.mockRestore();
  });

  it("reads and persists the shared snap sensitivity preference", async () => {
    (globalThis as HookWindow).__mmkvStore?.set(
      "quick-panel.snap-sensitivity",
      "low",
    );

    await render(<HookProbe />);

    expect(getHook().snapSensitivity).toBe("low");
    await act(() => getHook().setSnapSensitivity("strong"));

    expect(getHook().snapSensitivity).toBe("strong");
    expect(
      (globalThis as HookWindow).__mmkvStore?.get("quick-panel.snap-sensitivity"),
    ).toBe("strong");
  });

  it("keeps Controls-only Next blocked until the active panel commits", async () => {
    await render(<HookProbe />);
    await act(async () => getHook().importScreenshot());

    await act(() => getHook().goForward());
    await act(() => getHook().setEnabledControls(["buttonBox"]));
    await act(() => getHook().goForward());
    await act(() => getHook().goForward());
    expect(getHook().phase).toBe("buttonBox");

    const outer = useQuickPanelStore.getState().calibrationDraft!.outerRect!;
    const finalRect = { x: outer.x + 10, y: outer.y + 20, width: 80, height: 80, radius: 0 };
    await act(() => getHook().beginPanelGesture("buttonBox", 1));
    await act(() => getHook().goForward());
    expect(getHook().phase).toBe("buttonBox");

    await act(() => getHook().commitPanelGesture("buttonBox", 1, finalRect));
    const draft = useQuickPanelStore.getState().calibrationDraft;
    expect(draft?.target === "controls" ? draft.controlPanels?.buttonBox : null).toEqual(finalRect);
    await act(() => getHook().goForward());
    expect(getHook().phase).toBe("confirm");
  });

  it("applies the same pending guard to Buttons-only", async () => {
    useQuickPanelStore.setState({
      ...createInitialQuickPanelStateData(),
      selectedAdvancedTarget: "buttons",
    });
    await render(<HookProbe />);
    await act(async () => getHook().importScreenshot());

    const outer = useQuickPanelStore.getState().calibrationDraft!.outerRect!;
    await act(() => getHook().goForward());
    await act(() => getHook().setButtons([{
      id: "button-1",
      label: "Wi-Fi",
      customIconId: null,
      rect: { x: outer.x + 10, y: outer.y + 20, width: 80, height: 80, radius: 0 },
    }]));
    await act(() => getHook().goForward());
    await act(() => getHook().goForward());
    expect(getHook().phase).toBe("button-1");

    await act(() => getHook().beginPanelGesture("button-1", 1));
    await act(() => getHook().goForward());
    expect(getHook().phase).toBe("button-1");
    await act(() => getHook().commitPanelGesture("button-1", 1, {
      x: outer.x + 20,
      y: outer.y + 30,
      width: 80,
      height: 80,
      radius: 0,
    }));
    await act(() => getHook().goForward());
    expect(getHook().phase).toBe("confirm");
  });

  it.each(["controls", "buttons", "combined"] as const)(
    "keeps leavingDraft and leavingPhase stable after saving %s",
    async (target) => {
      useQuickPanelStore.setState({
        ...createInitialQuickPanelStateData(),
        selectedAdvancedTarget: target,
      });
      await render(<HookProbe />);
      await act(async () => getHook().importScreenshot());
      const outer = useQuickPanelStore.getState().calibrationDraft!.outerRect!;

      await act(() => getHook().goForward());
      if (target !== "buttons") {
        await act(() => getHook().setEnabledControls(["buttonBox"]));
        await act(() => getHook().goForward());
      }
      if (target !== "controls") {
        await act(() =>
          getHook().setButtons([
            {
              id: "button-1",
              label: "Wi-Fi",
              customIconId: null,
              rect: { x: outer.x + 10, y: outer.y + 10, width: 80, height: 80, radius: 0 },
            },
          ]),
        );
        await act(() => getHook().goForward());
      }
      // Grid -> alignment panel(s) -> confirm
      await act(() => getHook().goForward());
      if (target !== "buttons") {
        await act(() =>
          useQuickPanelStore.getState().setPanel("buttonBox", {
            x: outer.x + 10,
            y: outer.y + 120,
            width: 80,
            height: 80,
            radius: 0,
          }),
        );
        await act(() => getHook().goForward());
      }
      if (target !== "controls") {
        await act(() => getHook().goForward());
      }
      expect(getHook().phase).toBe("confirm");

      const draftBeforeSave = getHook().advancedDraft;
      await act(() => getHook().saveCalibration());

      expect(mockDismissTo).toHaveBeenCalledWith("/customize");
      expect(useQuickPanelStore.getState().calibrationDraft).toBeNull();
      expect(getHook().phase).toBe("confirm");
      expect(getHook().advancedDraft).toEqual(draftBeforeSave);
    },
  );
});
