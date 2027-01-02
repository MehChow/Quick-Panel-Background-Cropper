import {
  clampGridValue,
  getSnapGridPoints,
  snapMovedPanelRect,
  snapResizedPanelRect,
} from "@/features/quick-panel/calibration/advanced/advanced-grid";
import { gridGapRatio } from "@/features/quick-panel/calibration/advanced/advanced-snap-axis";
import { AdvancedGridSheet } from "@/features/quick-panel/calibration/advanced/AdvancedGridSheet";
import { AdvancedPanelCanvas } from "@/features/quick-panel/calibration/advanced/components/AdvancedPanelCanvas";
import { CalibrationFlow } from "@/features/quick-panel/calibration/advanced/CalibrationFlow";
import { useAdvancedCalibrationScreen } from "@/features/quick-panel/calibration/advanced/hooks/useAdvancedCalibrationScreen";
import type { PanelRect } from "@/features/quick-panel/model/types";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import { loadCalibrations } from "@/features/quick-panel/store/calibration-storage";
import { resetStorageRuntimeForTests } from "@/features/quick-panel/store/startup-storage";
import { ThemeProvider } from "@/theme";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react-native";
import { Appearance } from "react-native";
import i18n from "../i18next/i18next";

jest.mock("expo-image", () => ({
  Image: () => null,
}));

jest.mock("expo-router", () => ({
  useRouter: () => ({
    back: jest.fn(),
    canGoBack: () => true,
    dismissTo: jest.fn(),
    replace: jest.fn(),
  }),
}));

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 34, bottom: 24, left: 0, right: 0 }),
}));

jest.mock("@/data/images", () => ({
  images: { tutorialCorrect: "tutorial-correct" },
}));

const screenshot = { uri: "file:///panel.png", width: 1080, height: 2340 };
const outerRect: PanelRect = { x: 46, y: 340, width: 988, height: 1833, radius: 0 };

const controlPanels = {
  buttonBox: { x: 48, y: 574, width: 984, height: 438, radius: 0 },
  brightness: { x: 48, y: 1038, width: 984, height: 204, radius: 0 },
  volume: { x: 48, y: 1270, width: 984, height: 205, radius: 0 },
  mediaPlayer: { x: 48, y: 1502, width: 984, height: 205, radius: 0 },
};

const buttonItem = {
  id: "button-1" as const,
  label: "Wi-Fi",
  customIconId: null,
  rect: { x: 48, y: 342, width: 480, height: 204, radius: 0 },
};

describe("Q6/Q7 snapping grid geometry, overlay and persistence", () => {
  beforeEach(() => {
    resetStorageRuntimeForTests();
    useQuickPanelStore.setState(useQuickPanelStore.getInitialState(), true);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("clamps grid values independently to integers between 1 and 8", () => {
    expect(clampGridValue(0)).toBe(1);
    expect(clampGridValue(-3)).toBe(1);
    expect(clampGridValue(1.4)).toBe(1);
    expect(clampGridValue(4.6)).toBe(5);
    expect(clampGridValue(8)).toBe(8);
    expect(clampGridValue(12)).toBe(8);
  });

  it("produces 21 interior dots at 4 x 8 and exact interior counts at 1x1, 1x8, 8x1 and 8x8", () => {
    const rect: PanelRect = { x: 0, y: 0, width: 400, height: 800, radius: 0 };

    const dots4x8 = getSnapGridPoints(rect, { columns: 4, rows: 8 });
    expect(dots4x8).toHaveLength(21);
    expect(dots4x8.every((p) => p.x > 0 && p.x < 400 && p.y > 0 && p.y < 800)).toBe(true);
    // Equal-cell + equal-gutter spacing places outer interior dots symmetrically closer to outer edges,
    // while keeping the exact center dot centered on even grids.
    expect(dots4x8[0].x).toBeCloseTo((400 / (4 - gridGapRatio)) * (1 - gridGapRatio / 2), 6);
    expect(dots4x8[0].y).toBeCloseTo((800 / (8 - gridGapRatio)) * (1 - gridGapRatio / 2), 6);
    expect(dots4x8[10].x).toBeCloseTo(200, 6);
    expect(dots4x8[10].y).toBeCloseTo(400, 6);
    expect(dots4x8[20].x).toBeCloseTo(400 - dots4x8[0].x, 6);
    expect(dots4x8[20].y).toBeCloseTo(800 - dots4x8[0].y, 6);

    expect(getSnapGridPoints(rect, { columns: 1, rows: 1 })).toHaveLength(0);

    const dots1x8 = getSnapGridPoints(rect, { columns: 1, rows: 8 });
    expect(dots1x8).toHaveLength(7);
    expect(dots1x8.every((p) => p.x === 200 && p.y > 0 && p.y < 800)).toBe(true);

    const dots8x1 = getSnapGridPoints(rect, { columns: 8, rows: 1 });
    expect(dots8x1).toHaveLength(7);
    expect(dots8x1.every((p) => p.y === 400 && p.x > 0 && p.x < 400)).toBe(true);

    const dots8x8 = getSnapGridPoints(rect, { columns: 8, rows: 8 });
    expect(dots8x8).toHaveLength(49);
    expect(dots8x8.every((p) => p.x > 0 && p.x < 400 && p.y > 0 && p.y < 800)).toBe(true);
  });

  it.each([
    [1, 1],
    [1, 8],
    [8, 1],
    [4, 8],
    [8, 8],
  ] as const)("keeps outer snap edges coincident with the confirmed crop at %i x %i", (columns, rows) => {
    const crop: PanelRect = { x: 20, y: 40, width: 320, height: 640, radius: 0 };
    const start: PanelRect = { x: 60, y: 120, width: 100, height: 100, radius: 0 };
    const nearTopLeft: PanelRect = { x: 24, y: 44, width: 100, height: 100, radius: 0 };
    const moved = snapMovedPanelRect(nearTopLeft, start, crop, { columns, rows }, 1, "balanced");
    expect(moved.rect.x).toBe(crop.x);
    expect(moved.rect.y).toBe(crop.y);

    const nearBottomRight: PanelRect = { x: 236, y: 576, width: 100, height: 100, radius: 0 };
    const resized = snapResizedPanelRect(
      nearBottomRight,
      start,
      crop,
      { columns, rows },
      1,
      "balanced",
      "bottomRight",
    );
    expect(resized.rect.x + resized.rect.width).toBe(crop.x + crop.width);
    expect(resized.rect.y + resized.rect.height).toBe(crop.y + crop.height);
  });

  it("renders 21 interior dots and outer green frame on the confirmed crop canvas at 4 x 8", async () => {
    const { rerender } = await render(
      <ThemeProvider>
        <AdvancedPanelCanvas
          grid={{ columns: 4, rows: 8 }}
          isGridPhase
          onGestureBegin={jest.fn()}
          onGestureCommit={jest.fn()}
          outerRect={outerRect}
          panelItems={[]}
          panels={{}}
          phase="grid"
          screenshot={screenshot}
          snapSensitivity="balanced"
        />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("advanced-grid-canvas")).toBeTruthy();
    expect(screen.getByTestId("advanced-grid-frame")).toBeTruthy();
    expect(screen.getAllByTestId(/^snap-grid-dot-/)).toHaveLength(21);

    await rerender(
      <ThemeProvider>
        <AdvancedPanelCanvas
          grid={{ columns: 1, rows: 1 }}
          isGridPhase
          onGestureBegin={jest.fn()}
          onGestureCommit={jest.fn()}
          outerRect={outerRect}
          panelItems={[]}
          panels={{}}
          phase="grid"
          screenshot={screenshot}
          snapSensitivity="balanced"
        />
      </ThemeProvider>,
    );
    expect(screen.queryAllByTestId(/^snap-grid-dot-/)).toHaveLength(0);
  });

  it("opens Q7 How to set the grid from header Help and closes without changing grid counts", async () => {
    await i18n.changeLanguage("en");
    useQuickPanelStore.setState({
      selectedAdvancedTarget: "combined",
      calibrationDraft: {
        target: "combined",
        screenshot,
        outerRect,
        enabledControls: ["buttonBox", "brightness", "volume", "mediaPlayer"],
        controlPanels,
        buttons: [buttonItem],
      },
    });

    function GridHarness() {
      const controller = useAdvancedCalibrationScreen("combined");
      return (
        <CalibrationFlow
          controller={{ ...controller, phase: "grid", isGridPhase: true }}
          emptySelection={false}
          target="combined"
        >
          {null}
        </CalibrationFlow>
      );
    }

    await render(
      <ThemeProvider>
        <GridHarness />
      </ThemeProvider>,
    );

    expect(screen.getByText("Set snapping grid")).toBeTruthy();
    expect(
      screen.getByText("Set 1 - 8 columns and rows so the dots fall between Controls and Buttons."),
    ).toBeTruthy();

    await fireEvent.press(screen.getByTestId("advanced-grid-columns-decrement"));
    await fireEvent.press(screen.getByTestId("advanced-grid-rows-increment"));
    expect(screen.getByTestId("advanced-grid-columns-value")).toHaveTextContent("3");
    expect(screen.getByTestId("advanced-grid-rows-value")).toHaveTextContent("6");

    await fireEvent.press(screen.getByRole("button", { name: "Help" }));
    expect(screen.getByText("How to set the grid")).toBeTruthy();
    expect(screen.getByText("4 columns")).toBeTruthy();
    expect(screen.getByText("8 rows")).toBeTruthy();

    await fireEvent.press(screen.getByRole("button", { name: "Got it" }));
    expect(screen.queryByText("How to set the grid")).toBeNull();
    expect(screen.getByTestId("advanced-grid-columns-value")).toHaveTextContent("3");
    expect(screen.getByTestId("advanced-grid-rows-value")).toHaveTextContent("6");
  });

  it("renders Q7 in both schemes across en, zh and es", async () => {
    for (const scheme of ["dark", "light"] as const) {
      jest.spyOn(Appearance, "getColorScheme").mockReturnValue(scheme);
      for (const locale of ["en", "zh", "es"] as const) {
        await i18n.changeLanguage(locale);
        const onClose = jest.fn();
        const view = await render(
          <ThemeProvider>
            <AdvancedGridSheet onClose={onClose} target="combined" />
          </ThemeProvider>,
        );
        expect(screen.getByText(i18n.t("advancedCalibration.gridSheetTitle"))).toBeTruthy();
        expect(screen.getByText(i18n.t("advancedCalibration.combinedGridSheetSubtitle"))).toBeTruthy();
        expect(screen.getByText(i18n.t("advancedCalibration.gridExampleColumns"))).toBeTruthy();
        expect(screen.getByText(i18n.t("advancedCalibration.gridExampleRows"))).toBeTruthy();
        await fireEvent.press(screen.getByRole("button", { name: i18n.t("mode.gotIt") }));
        expect(onClose).toHaveBeenCalledTimes(1);
        await view.unmount();
      }
    }
  });

  it("restores the grid draft when returning from alignment across all three targets", async () => {
    // 1. Controls only
    useQuickPanelStore.setState({
      selectedAdvancedTarget: "controls",
      calibrationDraft: {
        target: "controls",
        screenshot,
        outerRect,
        enabledControls: ["buttonBox"],
        controlPanels,
      },
    });
    const controlsHook = await renderHook(() => useAdvancedCalibrationScreen());
    await act(async () => {
      controlsHook.result.current.goForward(); // outer -> panelSelection
    });
    await act(async () => {
      controlsHook.result.current.goForward(); // panelSelection -> grid
    });
    await act(async () => {
      controlsHook.result.current.setColumns(1);
      controlsHook.result.current.setRows(8);
    });
    await act(async () => {
      controlsHook.result.current.goForward(); // grid -> buttonBox alignment
    });
    expect(controlsHook.result.current.phase).toBe("buttonBox");
    await act(async () => {
      controlsHook.result.current.goBack(); // buttonBox -> grid
    });
    expect(controlsHook.result.current.phase).toBe("grid");
    expect(controlsHook.result.current.grid).toEqual({ columns: 1, rows: 8 });
    expect(controlsHook.result.current.advancedDraft?.outerRect).toEqual(outerRect);
    await controlsHook.unmount();

    // 2. Buttons only
    useQuickPanelStore.setState({
      selectedAdvancedTarget: "buttons",
      calibrationDraft: {
        target: "buttons",
        screenshot,
        outerRect,
        buttons: [buttonItem],
      },
    });
    const buttonsHook = await renderHook(() => useAdvancedCalibrationScreen());
    await act(async () => {
      buttonsHook.result.current.goForward(); // outer -> panelSelection
    });
    await act(async () => {
      buttonsHook.result.current.goForward(); // panelSelection -> grid
    });
    await act(async () => {
      buttonsHook.result.current.setColumns(8);
      buttonsHook.result.current.setRows(1);
    });
    await act(async () => {
      buttonsHook.result.current.goForward(); // grid -> button-1 alignment
    });
    expect(buttonsHook.result.current.phase).toBe("button-1");
    await act(async () => {
      buttonsHook.result.current.goBack(); // button-1 -> grid
    });
    expect(buttonsHook.result.current.phase).toBe("grid");
    expect(buttonsHook.result.current.grid).toEqual({ columns: 8, rows: 1 });
    await buttonsHook.unmount();

    // 3. Controls + Buttons
    useQuickPanelStore.setState({
      selectedAdvancedTarget: "combined",
      calibrationDraft: {
        target: "combined",
        screenshot,
        outerRect,
        enabledControls: ["buttonBox"],
        controlPanels,
        buttons: [buttonItem],
      },
    });
    const combinedHook = await renderHook(() => useAdvancedCalibrationScreen("combined"));
    await act(async () => {
      combinedHook.result.current.goForward(); // outer -> controlSelection
    });
    await act(async () => {
      combinedHook.result.current.goForward(); // controlSelection -> buttonSelection
    });
    await act(async () => {
      combinedHook.result.current.goForward(); // buttonSelection -> grid
    });
    await act(async () => {
      combinedHook.result.current.setColumns(4);
      combinedHook.result.current.setRows(8);
    });
    await act(async () => {
      combinedHook.result.current.goForward(); // grid -> buttonBox alignment
    });
    expect(combinedHook.result.current.phase).toBe("buttonBox");
    await act(async () => {
      combinedHook.result.current.goBack(); // buttonBox -> grid
    });
    expect(combinedHook.result.current.phase).toBe("grid");
    expect(combinedHook.result.current.grid).toEqual({ columns: 4, rows: 8 });
    await combinedHook.unmount();
  });

  it("keeps saved grid counts strictly independent across all three targets", () => {
    const store = useQuickPanelStore.getState();

    // Save Controls only with 3 x 6
    useQuickPanelStore.setState({
      selectedAdvancedTarget: "controls",
      calibrationDraft: {
        target: "controls",
        screenshot,
        outerRect,
        enabledControls: ["buttonBox", "brightness", "volume", "mediaPlayer"],
        controlPanels,
      },
    });
    expect(store.acceptCalibration({ columns: 3, rows: 6 })).toBe(true);

    // Save Buttons only with 8 x 1
    useQuickPanelStore.setState({
      selectedAdvancedTarget: "buttons",
      calibrationDraft: {
        target: "buttons",
        screenshot,
        outerRect,
        buttons: [buttonItem],
      },
    });
    expect(store.acceptCalibration({ columns: 8, rows: 1 })).toBe(true);

    // Save Combined with 4 x 8
    useQuickPanelStore.setState({
      selectedAdvancedTarget: "combined",
      calibrationDraft: {
        target: "combined",
        screenshot,
        outerRect,
        enabledControls: ["buttonBox", "brightness", "volume", "mediaPlayer"],
        controlPanels,
        buttons: [buttonItem],
      },
    });
    expect(store.acceptCalibration({ columns: 4, rows: 8 })).toBe(true);

    // Re-save Controls only with 1 x 1 -> Buttons & Combined must stay untouched
    useQuickPanelStore.setState({
      selectedAdvancedTarget: "controls",
      calibrationDraft: {
        target: "controls",
        screenshot,
        outerRect,
        enabledControls: ["buttonBox", "brightness", "volume", "mediaPlayer"],
        controlPanels,
      },
    });
    expect(store.acceptCalibration({ columns: 1, rows: 1 })).toBe(true);

    const state = useQuickPanelStore.getState();
    expect(state.advancedCalibration?.grid).toEqual({ columns: 1, rows: 1 });
    expect(state.advancedButtonsCalibration?.grid).toEqual({ columns: 8, rows: 1 });
    expect(state.advancedCombinedCalibration?.grid).toEqual({ columns: 4, rows: 8 });

    const persisted = loadCalibrations();
    expect(persisted.advancedControls?.grid).toEqual({ columns: 1, rows: 1 });
    expect(persisted.advancedButtons?.grid).toEqual({ columns: 8, rows: 1 });
    expect(persisted.advancedCombined?.grid).toEqual({ columns: 4, rows: 8 });
  });
});
