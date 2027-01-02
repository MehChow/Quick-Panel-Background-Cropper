import CalibrationRoute from "@/app/advanced-calibration";
import RetiredRoute from "@/app/calibration";
import CustomizeRoute from "@/app/customize";
import { SelectModeScreen } from "@/features/quick-panel/select-mode/SelectModeScreen";
import { cardPlacement, dragPosition } from "@/features/quick-panel/select-mode/useTargetCarousel";
import * as calibrationStorage from "@/features/quick-panel/store/calibration-storage";
import { useQuickPanelStore as store } from "@/features/quick-panel/store/quick-panel-store";
import { resetStorageRuntimeForTests } from "@/features/quick-panel/store/startup-storage";
import { darkTheme, lightTheme, ThemeProvider } from "@/theme";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { AccessibilityInfo, Appearance, Dimensions, StyleSheet } from "react-native";
import { withTiming } from "react-native-reanimated";
import { GestureHandlerRootView, State } from "react-native-gesture-handler";
import { fireGestureHandler, getByGestureTestId } from "react-native-gesture-handler/jest-utils";
import i18n from "../i18next/i18next";
import { enLocale, esLocale, zhLocale } from "../i18next/resources";
import { reusedThreeTargetCalibrations } from "../test-fixtures/qpbc-baseline-fixtures";

const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock("expo-router", () => ({
  useRouter: () => ({ push: mockPush, back: mockBack, canGoBack: () => true }),
  Redirect: ({ href }: { href: string }) => {
    const { Text } = jest.requireActual("react-native");
    return <Text>{href}</Text>;
  },
}));
jest.mock("@/features/quick-panel/calibration/advanced/AdvancedCalibrationScreen", () => ({
  AdvancedCalibrationScreen: () => null,
}));
jest.mock("@/features/quick-panel/customize/CustomizeScreen", () => ({ CustomizeScreen: () => null }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 34, bottom: 24, left: 0, right: 0 }),
}));
jest.mock("@/data/images", () => ({ images: { exampleSrc: "sunset" } }));
jest.mock("expo-image", () => ({ Image: jest.requireActual("react-native").View }));
jest.mock("react-native-reanimated", () => {
  const mock = jest.requireActual("react-native-reanimated/mock");
  return { ...mock, withTiming: jest.fn(mock.withTiming) };
});

const windowSize = Dimensions.get("window");
const show = () => render(<GestureHandlerRootView><ThemeProvider><SelectModeScreen /></ThemeProvider></GestureHandlerRootView>);
async function tapCard(target: "controls" | "buttons" | "combined", state: State = State.END) {
  await act(async () => {
    fireGestureHandler(getByGestureTestId(`target-tap-${target}`), [{ state: State.BEGAN }, { state }]);
  });
}
async function press(name: string) {
  await act(async () => {
    await fireEvent.press(screen.getByRole("button", { name }));
    // Flush the Worklets mock's scheduled UI frame.
    await new Promise(requestAnimationFrame);
  });
}
const style = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style);
const png = { id: "button-1", label: "Wi-Fi", fileName: "1.png", uri: "file://1", previewUri: "file://1" } as const;

beforeEach(async () => {
  jest.clearAllMocks();
  resetStorageRuntimeForTests();
  store.getState().hydrateFromStorage();
  jest.spyOn(Appearance, "getColorScheme").mockReturnValue("dark");
  await i18n.changeLanguage("en");
});
afterEach(() => {
  jest.restoreAllMocks();
  Dimensions.set({ window: windowSize });
});

it.each([
  ["en", "dark", enLocale.translation.mode, 390, 844],
  ["zh", "dark", zhLocale.translation.mode, 600, 960],
  ["es", "light", esLocale.translation.mode, 320, 568],
] as const)("loops both ways and preserves selection across T4 in %s %s", async (locale, scheme, copy, width, height) => {
  Dimensions.set({ window: { ...windowSize, width, height } });
  jest.mocked(Appearance.getColorScheme).mockReturnValue(scheme);
  await i18n.changeLanguage(locale);
  await show();
  expect(screen.getByText(copy.title)).toBeTruthy();
  expect(screen.getByText(copy.subtitle)).toBeTruthy();
  expect(screen.getByText(copy.setup)).toBeTruthy();
  expect(screen.getByText(copy.continue)).toBeTruthy();
  expect(screen.getByText(copy.controls)).toBeTruthy();
  expect(screen.getByTestId("card-side-buttons")).toBeTruthy();
  expect(screen.getByTestId("card-side-combined")).toBeTruthy();
  expect(screen.getAllByTestId(/^dot-/)).toHaveLength(3);
  expect(screen.queryByText(/Default|Advanced/)).toBeNull();
  for (const name of [copy.previous, copy.next]) {
    expect(screen.getByRole("button", { name })).toHaveStyle({ minWidth: 48, minHeight: 48 });
  }
  await press(copy.previous);
  expect(screen.getByText(copy.buttons)).toBeTruthy();
  await press(copy.previous);
  expect(screen.getByText(copy.combined)).toBeTruthy();
  await press(copy.next);
  expect(screen.getByTestId("dot-buttons").props.accessibilityState.selected).toBe(true);
  await press(copy.help);
  expect(screen.getByText(copy.helpTitle)).toBeTruthy();
  expect(screen.getByText(copy.note)).toBeTruthy();
  expect(screen.getAllByText(copy.recommended)).toHaveLength(1);
  for (const summary of Object.values(copy.summary)) expect(screen.getByText(summary)).toBeTruthy();
  expect(screen.getAllByTestId(/^card-mini-/)).toHaveLength(3);
  expect(screen.queryAllByTestId(/^sunset-mini-/)).toHaveLength(0);
  await press(copy.gotIt);
  expect(screen.queryByText(copy.note)).toBeNull();
  expect(screen.getByText(copy.buttons)).toBeTruthy();
  await tapCard("combined");
  expect(screen.getByText(copy.combined)).toBeTruthy();
  await tapCard("buttons");
  expect(screen.getByText(copy.buttons)).toBeTruthy();
  expect(mockPush).not.toHaveBeenCalled();
  await press(copy.next);
  expect(screen.getByText(copy.controls)).toBeTruthy();
});

it("keeps the cards moving through the loop and wraps the far card outside the viewport", () => {
  expect(cardPlacement(0)).toEqual({ x: 0, focus: 1 });
  expect(cardPlacement(1)).toEqual({ x: 133, focus: 0 });
  expect(cardPlacement(-0.5)).toEqual({ x: -66.5, focus: 0.5 });
  expect(cardPlacement(-2.5)).toEqual({ x: 66.5, focus: 0.5 });
  expect(cardPlacement(2)).toEqual({ x: -133, focus: 0 });
  expect(Math.abs(cardPlacement(1.5).x) - 104 / 2).toBeGreaterThanOrEqual(390 / 2);
});

it("follows the finger and leaves room to settle even on long or interrupted swipes", () => {
  expect(dragPosition(1, 1, 0.4)).toBeCloseTo(1.4);
  expect(dragPosition(1, 1, -0.4)).toBeCloseTo(0.6);
  expect(dragPosition(1, 1, 2)).toBeCloseTo(1.875);
  expect(dragPosition(1.8, 2, -0.05)).toBeCloseTo(1.75);
  expect(dragPosition(1.8, 2, -1)).toBeGreaterThan(1);
  expect(dragPosition(1.8, 2, 1)).toBeGreaterThan(2);
});

it("waits for a completed slide to update the title, status and dot together", async () => {
  store.setState({ advancedCalibration: reusedThreeTargetCalibrations.advancedControls });
  await show();
  const timing = jest.mocked(withTiming)
    .mockImplementationOnce((value) => value)
    .mockImplementationOnce((value) => value);
  await press("Next target");
  expect(screen.getByText("Controls only")).toBeTruthy();
  expect(screen.getByText("Saved layout")).toBeTruthy();
  expect(screen.getByTestId("dot-controls").props.accessibilityState.selected).toBe(true);
  await press("Next target");
  await act(async () => timing.mock.calls[0][2]!(false));
  expect(screen.getByText("Controls only")).toBeTruthy();
  await act(async () => timing.mock.calls[1][2]!(true));
  expect(screen.getByText("Buttons only")).toBeTruthy();
  expect(screen.getByText("Needs setup")).toBeTruthy();
  expect(screen.getByTestId("dot-buttons").props.accessibilityState.selected).toBe(true);
});

it("ignores taps on the center card and cancelled touches", async () => {
  await show();
  await tapCard("controls");
  await tapCard("combined", State.CANCELLED);
  expect(withTiming).not.toHaveBeenCalled();
  expect(screen.getByText("Controls only")).toBeTruthy();
  expect(mockPush).not.toHaveBeenCalled();
});

it("reverses a moving card without restarting a slide to the same target", async () => {
  await show();
  const timing = jest.mocked(withTiming).mockImplementationOnce(() => 0.6);
  await tapCard("buttons");
  await tapCard("buttons");
  expect(timing).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Controls only")).toBeTruthy();
  await tapCard("controls");
  expect(timing.mock.calls.map(([to]) => to)).toEqual([0, 1]);
  await act(async () => timing.mock.calls[0][2]!(false));
  expect(screen.getByText("Controls only")).toBeTruthy();
  expect(mockPush).not.toHaveBeenCalled();
});

it("taps the visible neighbor across the loop and continues to it during the slide", async () => {
  await show();
  await tapCard("buttons");
  const timing = jest.mocked(withTiming).mockImplementationOnce(() => -0.3);
  await tapCard("combined");
  expect(timing.mock.calls.map(([to]) => to)).toEqual([0, -1]);
  expect(screen.getByText("Buttons only")).toBeTruthy();
  await press("Continue");
  expect(store.getState().selectedAdvancedTarget).toBe("combined");
});

it("uses the incoming target if Continue is pressed while sliding", async () => {
  await show();
  jest.mocked(withTiming).mockImplementationOnce((value) => value);
  await press("Previous target");
  await press("Continue");
  expect(store.getState().selectedAdvancedTarget).toBe("buttons");
});

it("skips the settle animation under reduced motion", async () => {
  jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
  await show();
  await press("Next target");
  expect(screen.getByText("Controls + Buttons")).toBeTruthy();
  await tapCard("controls");
  expect(screen.getByText("Controls only")).toBeTruthy();
  expect(withTiming).not.toHaveBeenCalled();
});

it("commits one page per horizontal swipe and ignores cancelled and short drags", async () => {
  await show();
  async function swipe(translationX: number, state: State = State.END, velocityX = 0) {
    await act(async () => {
      fireGestureHandler(getByGestureTestId("target-swipe"), [
        { state: State.ACTIVE, translationX, velocityX: 0 },
        { state, translationX, velocityX },
      ]);
    });
  }
  await swipe(-100, State.CANCELLED);
  await swipe(-18);
  expect(screen.getByText("Controls only")).toBeTruthy();
  await swipe(-105);
  expect(screen.getByText("Controls + Buttons")).toBeTruthy();
  await swipe(-200);
  expect(screen.getByText("Buttons only")).toBeTruthy();
  await swipe(100);
  expect(screen.getByText("Controls + Buttons")).toBeTruthy();
  await swipe(-16, State.END, -730);
  expect(screen.getByText("Buttons only")).toBeTruthy();
});

it.each(["controls", "buttons", "combined"] as const)("masks a single sunset crop for %s", async (target) => {
  store.setState({ lastExportedAdvancedTarget: target });
  await show();
  const controls = ["box", "brightness", "volume", "media"];
  const buttons = ["wifi", "bluetooth", "large", "share", "data"];
  const active = target === "controls" ? controls : target === "buttons" ? buttons : [...controls, ...buttons];
  expect(screen.getAllByTestId(/^sunset-center-/)).toHaveLength(active.length);
  for (const id of active) {
    const panel = style(`panel-center-${target}-${id}`);
    const image = style(`sunset-center-${target}-${id}`);
    expect(panel.left + image.left).toBeCloseTo(-65.34 * 26 / 60.5);
    expect(panel.top + image.top).toBeCloseTo(6.09 * 26 / 60.5);
    expect(image.width).toBeCloseTo(430 * 26 / 60.5);
  }
  for (const id of ["box", "large"]) {
    expect(style(`panel-center-${target}-${id}`).borderRadius).toBeCloseTo(11.7);
    const side = screen.getAllByTestId(new RegExp("panel-side-.*-" + id + "$"))[0];
    const sideArtwork = screen.getAllByTestId(/^artwork-side-/)[0];
    const scale = StyleSheet.flatten(sideArtwork.props.style).transform[0].scale;
    expect(StyleSheet.flatten(side.props.style).borderRadius * scale).toBeCloseTo(9.45);
  }
});

it("rethemes the visible card and open Help in place, then dismisses via the scrim", async () => {
  let change: (prefs: { colorScheme: "light" }) => void;
  jest.spyOn(Appearance, "addChangeListener").mockImplementation((listener) => {
    change = listener;
    return { remove: jest.fn() };
  });
  await show();
  await press("Next target");
  await press("Help");
  expect(style("card-center-combined").backgroundColor).toBe(darkTheme.colors.surfaceElevated);
  await act(async () => change({ colorScheme: "light" }));
  expect(style("card-center-combined").backgroundColor).toBe(lightTheme.colors.surfaceElevated);
  expect(style("panel-mini-buttons-wifi").backgroundColor).toBe(lightTheme.targets.buttons.button.background);
  await fireEvent.press(screen.getByTestId("target-help-scrim", { includeHiddenElements: true }));
  expect(screen.getByText("Controls + Buttons")).toBeTruthy();
  expect(screen.queryByTestId("target-help")).toBeNull();
});

for (const target of ["controls", "buttons", "combined"] as const) {
  it(`keeps the last successful ${target} preselection when another setup is abandoned`, async () => {
    const actions = store.getState();
    calibrationStorage.saveCalibrations(reusedThreeTargetCalibrations);
    actions.hydrateFromStorage();
    actions.selectAdvancedTarget(target);
    actions.finishExport([png]);
    actions.goToLanding();
    actions.hydrateFromStorage();
    const view = await show();
    expect(screen.getByTestId(`card-center-${target}`)).toBeTruthy();
    await press("Next target");
    await press("Continue");
    await view.unmount();
    actions.goToAdvancedCalibration();
    actions.goToModeSelection();
    actions.hydrateFromStorage();
    expect(calibrationStorage.loadLastExportedAdvancedTarget()).toBe(target);
    await show();
    expect(screen.getByTestId(`card-center-${target}`)).toBeTruthy();
    expect(screen.getByText("Saved layout")).toBeTruthy();
  });

  it.each([true, false])(`routes ${target} independently when saved is %s`, async (saved) => {
    const fixture = reusedThreeTargetCalibrations;
    calibrationStorage.saveCalibrations({
      default: fixture.default,
      advancedControls: (target === "controls") === saved ? fixture.advancedControls : null,
      advancedButtons: (target === "buttons") === saved ? fixture.advancedButtons : null,
      advancedCombined: (target === "combined") === saved ? fixture.advancedCombined : null,
    });
    store.getState().hydrateFromStorage();
    await show();
    if (target !== "controls") await press(target === "buttons" ? "Previous target" : "Next target");
    expect(screen.getByText(saved ? "Saved layout" : "Needs setup")).toBeTruthy();
    await press("Continue");
    expect(mockPush).toHaveBeenCalledWith(saved ? "/customize" : "/advanced-calibration");
    expect(store.getState()).toMatchObject({
      selectedAdvancedTarget: target,
      step: saved ? "imageSelection" : "advancedCalibration",
    });
    expect(calibrationStorage.loadLastExportedAdvancedTarget()).toBeNull();
  });
}

it("restores only the last successful 2.x export after cancellation, failure and reopening", async () => {
  calibrationStorage.saveLastExportedMode("default");
  calibrationStorage.saveLastExportedAdvancedTarget("buttons");
  store.getState().hydrateFromStorage();
  const first = await show();
  expect(screen.getByText("Controls only")).toBeTruthy();
  await press("Next target");
  await press("Continue");
  await first.unmount();
  const actions = store.getState();
  actions.finishExport([png]);
  actions.goToLanding();
  actions.hydrateFromStorage();
  const second = await show();
  expect(screen.getByText("Controls + Buttons")).toBeTruthy();
  await press("Next target");
  await press("Back");
  expect(mockBack).toHaveBeenCalled();
  await second.unmount();
  actions.selectAdvancedTarget("buttons");
  actions.failExport("cancelled");
  actions.finishExport([]);
  actions.hydrateFromStorage();
  await show();
  expect(screen.getByText("Controls + Buttons")).toBeTruthy();
});

it("retains compatibility data on save without making it a selectable target", () => {
  const fixture = reusedThreeTargetCalibrations;
  calibrationStorage.saveCalibrations(fixture);
  calibrationStorage.saveTargetCalibrations({ advancedControls: null, advancedCombined: null, advancedButtons: null });
  store.getState().hydrateFromStorage();
  expect(calibrationStorage.loadCalibrations().default).toEqual(fixture.default);
  for (const target of ["controls", "buttons", "combined"] as const) {
    expect(store.getState().selectAdvancedTarget(target)).toBe(false);
  }
});

it("blocks Customize until the selected target itself has been calibrated", async () => {
  store.setState({ advancedCalibration: reusedThreeTargetCalibrations.advancedControls });
  store.getState().selectAdvancedTarget("buttons");
  await render(<CustomizeRoute />);
  expect(screen.getByText("/select-mode")).toBeTruthy();
  await act(async () => { store.getState().selectAdvancedTarget("controls"); });
  expect(screen.queryByText("/select-mode")).toBeNull();
});

it("redirects retired and unselected routes even with a stored historical layout", async () => {
  calibrationStorage.saveCalibrations(reusedThreeTargetCalibrations);
  store.getState().hydrateFromStorage();
  await render(<><RetiredRoute /><CalibrationRoute /><CustomizeRoute /></>);
  expect(screen.getAllByText("/select-mode")).toHaveLength(3);
});
