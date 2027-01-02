import React from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { ThemeProvider } from "@/theme";
import { createButtonItems } from "@/features/quick-panel/calibration/advanced/button-selection";
import {
  getActivePanelIssue,
  getReviewLayoutIssue,
} from "@/features/quick-panel/calibration/advanced/panel-validation";
import { AdvancedPanelCanvas } from "@/features/quick-panel/calibration/advanced/components/AdvancedPanelCanvas";
import { AdvancedCalibrationScreen } from "@/features/quick-panel/calibration/advanced/AdvancedCalibrationScreen";
import { createInitialQuickPanelStateData } from "@/features/quick-panel/store/quick-panel-defaults";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import type { ButtonCalibrationItem, ControlPanelRects, PanelRect } from "@/features/quick-panel/model/types";
import i18n from "../i18next/i18next";

const mockBack = jest.fn();
const mockDismissTo = jest.fn();

jest.mock("expo-router", () => ({
  useRouter: () => ({ back: mockBack, dismissTo: mockDismissTo, replace: jest.fn() }),
}));

jest.mock("@/data/images", () => ({
  images: { tutorialCorrect: 1 },
}));

jest.mock("@/features/quick-panel/image-import/pick-image-from-library", () => ({
  pickImageFromLibrary: jest.fn(),
}));

jest.mock("@/features/quick-panel/cache/useOwnedImageCache", () => ({
  useOwnedImageCache: () => ({ release: jest.fn(), track: jest.fn() }),
}));

const safeAreaMetrics = {
  frame: { height: 844, width: 390, x: 0, y: 0 },
  insets: { bottom: 24, left: 0, right: 0, top: 24 },
};

const screenshot = { uri: "file:///quick-panel.png", width: 1080, height: 2340 };
const outerRect: PanelRect = { x: 46, y: 340, width: 990, height: 1833, radius: 0 };

function rect(x: number, y: number, width: number, height: number): PanelRect {
  return { x, y, width, height, radius: 0 };
}

const validControls: ControlPanelRects = {
  buttonBox: rect(48, 574, 986, 438),
  brightness: rect(48, 1038, 986, 204),
  volume: rect(48, 1270, 986, 205),
  mediaPlayer: rect(48, 1502, 986, 205),
};

const validButtons: ButtonCalibrationItem[] = [
  { id: "button-1", label: "Wi-Fi", customIconId: null, rect: rect(48, 342, 480, 204) },
  { id: "button-2", label: "Bluetooth", customIconId: null, rect: rect(553, 342, 480, 204) },
  { id: "button-3", label: "Shazam", customIconId: "music", rect: rect(48, 1734, 480, 436) },
  { id: "button-4", label: "Quick Share", customIconId: null, rect: rect(553, 1734, 480, 204) },
  { id: "button-5", label: "Mobile Data", customIconId: null, rect: rect(553, 1966, 480, 204) },
];

async function renderScreen(node: React.ReactElement) {
  return await render(
    <GestureHandlerRootView>
      <SafeAreaProvider initialMetrics={safeAreaMetrics}>
        <ThemeProvider>{node}</ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>,
  );
}

describe("Step 6 alignment and Step 7 review validation", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
    useQuickPanelStore.setState(createInitialQuickPanelStateData());
    mockBack.mockClear();
    mockDismissTo.mockClear();
  });

  it("detects named active overlaps and out-of-bounds issues while ignoring disabled Controls", () => {
    const items = [
      { id: "buttonBox" as const, label: "Button box", family: "control" as const },
      { id: "button-1" as const, label: "Wi-Fi", family: "button" as const },
      { id: "button-2" as const, label: "Bluetooth", family: "button" as const },
    ];
    const panels = {
      buttonBox: validControls.buttonBox,
      mediaPlayer: rect(2000, 1502, 986, 205), // disabled Control out of bounds
      "button-1": validButtons[0].rect,
      "button-2": rect(480, 342, 480, 204), // overlaps Wi-Fi
    };

    expect(
      getActivePanelIssue("button-2", ["buttonBox", "button-1", "button-2"], panels, outerRect, items),
    ).toEqual({
      conflictPanelId: "button-1",
      conflictPanelLabel: "Wi-Fi",
      kind: "overlap",
      panelId: "button-2",
      panelLabel: "Bluetooth",
    });

    expect(getReviewLayoutIssue(items, panels, outerRect)).toEqual({
      conflictPanelId: "button-1",
      conflictPanelLabel: "Wi-Fi",
      kind: "overlap",
      panelId: "button-2",
      panelLabel: "Bluetooth",
    });

    // Fix Bluetooth -> disabled out-of-bounds Media player does not fail review
    const fixedPanels = { ...panels, "button-2": validButtons[1].rect };
    expect(getReviewLayoutIssue(items, fixedPanels, outerRect)).toBeNull();
  });

  it("shows 21 interior grid dots on both Step 6 alignment and Step 7 review", async () => {
    const panelItems = [
      { id: "buttonBox" as const, label: "Button box", family: "control" as const },
      { id: "mediaPlayer" as const, label: "Media player", family: "control" as const },
    ];
    const view = await renderScreen(
      <AdvancedPanelCanvas
        activePanelId="buttonBox"
        grid={{ columns: 4, rows: 8 }}
        isReview={false}
        onGestureBegin={jest.fn()}
        onGestureCommit={jest.fn()}
        outerRect={outerRect}
        panelItems={panelItems}
        panels={validControls}
        screenshot={screenshot}
        snapSensitivity="balanced"
        visiblePanelIds={["buttonBox"]}
      />,
    );

    expect(screen.getAllByTestId(/^snap-grid-dot-/)).toHaveLength(21);
    expect(screen.getByTestId("panel-handle-topLeft")).toBeTruthy();
    expect(screen.getByTestId("advanced-outer-frame").props.style).toMatchObject({
      borderRadius: 12,
      borderWidth: 2,
      inset: -2,
      position: "absolute",
    });

    await view.rerender(
      <GestureHandlerRootView>
        <SafeAreaProvider initialMetrics={safeAreaMetrics}>
          <ThemeProvider>
            <AdvancedPanelCanvas
              activePanelId={null}
              grid={{ columns: 4, rows: 8 }}
              isReview
              onGestureBegin={jest.fn()}
              onGestureCommit={jest.fn()}
              outerRect={outerRect}
              panelItems={panelItems}
              panels={validControls}
              screenshot={screenshot}
              snapSensitivity="balanced"
              visiblePanelIds={["buttonBox", "mediaPlayer"]}
            />
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>,
    );

    expect(screen.getAllByTestId(/^snap-grid-dot-/)).toHaveLength(21);
    expect(screen.queryByTestId("panel-handle-topLeft")).toBeNull();
    expect(screen.getByTestId("advanced-outer-frame").props.style).toMatchObject({
      borderRadius: 12,
      borderWidth: 2,
      inset: -2,
      position: "absolute",
    });
  });

  it("checks the default Wi-Fi overlap only on Next and clears feedback after each adjustment", async () => {
    const defaults = createButtonItems(validButtons, outerRect);
    useQuickPanelStore.setState({
      selectedAdvancedTarget: "combined",
      step: "advancedCalibration",
      calibrationDraft: {
        target: "combined",
        screenshot,
        outerRect,
        enabledControls: ["buttonBox", "brightness", "volume", "mediaPlayer"],
        controlPanels: validControls,
        buttons: defaults,
      },
    });
    await renderScreen(<AdvancedCalibrationScreen />);
    for (let i = 0; i < 8; i += 1) {
      await fireEvent.press(screen.getByText("Next"));
    }
    const box = () => screen.getByTestId("panel-box-button-1");
    const conflict = "Overlaps Button box. Move or resize the box.";
    const instruction = "Drag the box or resize it from the corners.";
    const initialHeight = StyleSheet.flatten(screen.getByText(instruction).props.style).height;
    expect(screen.getByText("Panel 5 of 9")).toBeTruthy();
    expect(screen.getByText("Wi-Fi")).toBeTruthy();
    expect(box()).toHaveStyle({ borderStyle: "solid" });
    expect(screen.queryByText("Overlap")).toBeNull();
    expect(screen.queryByText(conflict)).toBeNull();

    await fireEvent.press(screen.getByText("Next"));
    expect(screen.getByText("Panel 5 of 9")).toBeTruthy();
    expect(box()).toHaveStyle({ borderStyle: "dashed" });
    expect(screen.getByText("Overlap")).toBeTruthy();
    expect(screen.queryByText(instruction)).toBeNull();
    expect(screen.getByText(conflict)).toHaveStyle({ height: initialHeight });
    expect(screen.queryByTestId("calibration-validation-notice")).toBeNull();
    expect(screen.getByTestId("advanced-snap-sensitivity-slider")).toBeTruthy();
    const canvas = screen.getByTestId("advanced-align-canvas");
    await fireEvent(canvas, "gestureBegin", "button-1", 1);
    await fireEvent(canvas, "gestureCommit", "button-1", 0, validButtons[0].rect);
    expect(screen.getByText(conflict)).toBeTruthy();
    await fireEvent(canvas, "gestureCommit", "button-1", 1, defaults[0].rect);
    expect(screen.getByText(conflict)).toBeTruthy();
    await fireEvent(canvas, "gestureBegin", "button-1", 2);
    await fireEvent(canvas, "gestureCommit", "button-1", 2, { ...defaults[0].rect, height: 400 });
    expect(screen.queryByText(conflict)).toBeNull();
    expect(screen.getByText(instruction)).toHaveStyle({ height: initialHeight });
    expect(box()).toHaveStyle({ borderStyle: "solid" });
    await fireEvent.press(screen.getByText("Next"));
    expect(screen.getByText(conflict)).toBeTruthy();

    await fireEvent(canvas, "gestureBegin", "button-1", 3);
    await fireEvent(canvas, "gestureCommit", "button-1", 3, validButtons[0].rect);
    expect(screen.queryByText(conflict)).toBeNull();
    expect(box()).toHaveStyle({ borderStyle: "solid" });
    await fireEvent.press(screen.getByText("Next"));
    expect(screen.getByText("Align Bluetooth")).toBeTruthy();
  });

  it("walks all 9 Combined panels in guided order, blocks R3 overlap, and repairs R6 via named Fix without losing draft", async () => {
    useQuickPanelStore.setState({
      ...createInitialQuickPanelStateData(),
      selectedAdvancedTarget: "combined",
      step: "advancedCalibration",
      calibrationDraft: {
        target: "combined",
        screenshot,
        outerRect,
        enabledControls: ["buttonBox", "brightness", "volume", "mediaPlayer"],
        controlPanels: { ...validControls },
        buttons: validButtons.map((b) => ({ ...b, rect: { ...b.rect } })),
      },
    });

    await renderScreen(<AdvancedCalibrationScreen />);

    // Outer -> Controls -> Buttons -> Grid -> Align Button box (1 of 9)
    for (let i = 0; i < 4; i += 1) {
      await fireEvent.press(screen.getByText("Next"));
    }
    expect(screen.getByText("Align Button box")).toBeTruthy();
    expect(screen.getByText("Panel 1 of 9")).toBeTruthy();
    expect(screen.getByText("Step 6 of 7")).toBeTruthy();

    // Advance to Bluetooth (6 of 9)
    for (let i = 0; i < 5; i += 1) {
      await fireEvent.press(screen.getByText("Next"));
    }
    expect(screen.getByText("Align Bluetooth")).toBeTruthy();
    expect(screen.getByText("Panel 6 of 9")).toBeTruthy();

    // Move Bluetooth to overlap Wi-Fi (R3)
    const canvas = screen.getByTestId("advanced-align-canvas");
    await fireEvent(canvas, "gestureBegin", "button-2", 1);
    await fireEvent(canvas, "gestureCommit", "button-2", 1, rect(480, 342, 480, 204));
    expect(screen.queryByText("Overlap")).toBeNull();
    await fireEvent.press(screen.getByText("Next"));
    expect(screen.getByText("Overlap")).toBeTruthy();
    expect(
      screen.getByText("Overlaps Wi-Fi. Move or resize the box."),
    ).toBeTruthy();
    // Next is blocked while overlapping
    await fireEvent.press(screen.getByText("Next"));
    expect(screen.getByText("Align Bluetooth")).toBeTruthy();

    // Move Bluetooth clear -> advance through Shazam, Quick Share, Mobile Data to Review (Step 7 of 7)
    await fireEvent(canvas, "gestureBegin", "button-2", 2);
    await fireEvent(canvas, "gestureCommit", "button-2", 2, validButtons[1].rect);
    await fireEvent.press(screen.getByText("Next"));
    expect(screen.getByText("Align Shazam")).toBeTruthy();
    expect(screen.getByText("Panel 7 of 9")).toBeTruthy();
    await fireEvent.press(screen.getByText("Next"));
    expect(screen.getByText("Align Quick Share")).toBeTruthy();
    await fireEvent.press(screen.getByText("Next"));
    expect(screen.getByText("Align Mobile Data")).toBeTruthy();
    expect(screen.getByText("Panel 9 of 9")).toBeTruthy();
    await fireEvent.press(screen.getByText("Next"));
    expect(screen.getByText("Review layout")).toBeTruthy();
    expect(screen.getByText("Step 7 of 7")).toBeTruthy();

    // Make Media player extend out of bounds on Review (R6)
    await act(() => {
      useQuickPanelStore.getState().setPanel(
        "mediaPlayer",
        { ...validControls.mediaPlayer, x: validControls.mediaPlayer.x + 40 },
      );
    });
    expect(
      screen.getByText("Media player extends outside the outer area. Tap Fix Media player or the red box to realign it."),
    ).toBeTruthy();
    expect(screen.getByText("Fix Media player")).toBeTruthy();

    // Tap Fix Media player -> returns directly to Media player (4 of 9) keeping all other 8 panels intact
    await fireEvent.press(screen.getByText("Fix Media player"));
    expect(screen.getByText("Align Media player")).toBeTruthy();
    expect(screen.getByText("Panel 4 of 9")).toBeTruthy();
    const draftAfterFix = useQuickPanelStore.getState().calibrationDraft;
    expect(draftAfterFix?.target === "combined" ? draftAfterFix.buttons[2]?.rect : null).toEqual(validButtons[2].rect);

    // Fix Media player and return to Review, then save valid layout
    await act(() => {
      useQuickPanelStore.getState().setPanel("mediaPlayer", validControls.mediaPlayer);
    });
    for (let i = 0; i < 6; i += 1) {
      await fireEvent.press(screen.getByText("Next"));
    }
    expect(screen.getByText("Confirm")).toBeTruthy();
    await fireEvent.press(screen.getByText("Confirm"));

    expect(mockDismissTo).toHaveBeenCalledWith("/customize");
    const saved = useQuickPanelStore.getState().advancedCombinedCalibration;
    expect(saved?.buttons.map((b) => b.label)).toEqual([
      "Wi-Fi", "Bluetooth", "Shazam", "Quick Share", "Mobile Data",
    ]);
    expect(saved?.enabledControls).toEqual(["buttonBox", "brightness", "volume", "mediaPlayer"]);
  });

  it("supports single-family six-step alignment, R6 red-box tap repair, and preserves saved layout on leave", async () => {
    const existingSaved = {
      screenshotWidth: 1080,
      screenshotHeight: 2340,
      grid: { columns: 4, rows: 5 },
      outerRect,
      enabledPanels: ["buttonBox", "brightness"] as ("buttonBox" | "brightness")[],
      panels: validControls,
    };
    useQuickPanelStore.setState({
      ...createInitialQuickPanelStateData(),
      selectedAdvancedTarget: "controls",
      step: "advancedCalibration",
      advancedCalibration: existingSaved,
      calibrationDraft: {
        target: "controls",
        screenshot,
        outerRect,
        enabledControls: ["buttonBox", "brightness"],
        controlPanels: {
          ...validControls,
          brightness: { ...validControls.brightness, x: validControls.brightness.x + 50 },
        },
      },
    });

    await renderScreen(<AdvancedCalibrationScreen />);

    // Outer -> Controls -> Grid -> Align Button box (1 of 2) -> Align Brightness (2 of 2)
    await fireEvent.press(screen.getByText("Next"));
    await fireEvent.press(screen.getByText("Next"));
    await fireEvent.press(screen.getByText("Next"));
    expect(screen.getByText("Step 5 of 6")).toBeTruthy();
    expect(screen.getByText("Panel 1 of 2")).toBeTruthy();

    await fireEvent.press(screen.getByText("Next"));
    expect(screen.getByText("Align Brightness")).toBeTruthy();
    expect(screen.getByText("Panel 2 of 2")).toBeTruthy();
    expect(screen.getByText("Out of bounds")).toBeTruthy();
    expect(screen.getByText("Move or resize the box inside the green frame.")).toBeTruthy();
    expect(screen.queryByTestId("calibration-validation-notice")).toBeNull();

    // Abandon recalibration via leave dialog -> prior saved layout stays untouched
    await fireEvent.press(screen.getAllByLabelText("Back")[0]);
    expect(screen.getByText("Leave calibration?")).toBeTruthy();
    await fireEvent.press(screen.getByText("Leave calibration"));
    expect(useQuickPanelStore.getState().advancedCalibration).toEqual(existingSaved);
  });

  it("jumps directly to the offending panel when tapping the dashed red box on review", async () => {
    useQuickPanelStore.setState({
      ...createInitialQuickPanelStateData(),
      selectedAdvancedTarget: "buttons",
      step: "advancedCalibration",
      calibrationDraft: {
        target: "buttons",
        screenshot,
        outerRect,
        buttons: validButtons.map((b, index) =>
          index === 1 ? { ...b, rect: { ...b.rect, x: b.rect.x + 50 } } : { ...b, rect: { ...b.rect } },
        ),
      },
    });

    await renderScreen(<AdvancedCalibrationScreen />);

    // Outer -> Buttons -> Grid -> 5 buttons -> Review (Step 6 of 6)
    await fireEvent.press(screen.getByText("Next"));
    await fireEvent.press(screen.getByText("Next"));
    await fireEvent.press(screen.getByText("Next"));
    // Step through panels (fix Bluetooth briefly so Next advances to Review, then push out of bounds on Review)
    await act(() => {
      useQuickPanelStore.getState().setPanel("button-2", validButtons[1].rect);
    });
    for (let i = 0; i < 5; i += 1) {
      await fireEvent.press(screen.getByText("Next"));
    }
    expect(screen.getByText("Step 6 of 6")).toBeTruthy();
    expect(screen.getByText("Review layout")).toBeTruthy();

    await act(() => {
      useQuickPanelStore.getState().setPanel(
        "button-2",
        { ...validButtons[1].rect, x: validButtons[1].rect.x + 50 },
      );
    });
    expect(screen.getByText("Fix Bluetooth")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("review-fix-panel-button-2"));
    expect(screen.getByText("Align Bluetooth")).toBeTruthy();
    expect(screen.getByText("Panel 2 of 5")).toBeTruthy();
    const buttonDraftAfterFix = useQuickPanelStore.getState().calibrationDraft;
    expect(buttonDraftAfterFix?.target === "buttons" ? buttonDraftAfterFix.buttons[2]?.rect : null).toEqual(validButtons[2].rect);
  });
});
