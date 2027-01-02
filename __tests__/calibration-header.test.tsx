import { CalibrationHeader } from "@/features/quick-panel/calibration/advanced/components/CalibrationHeader";
import { OuterCropHelpSheet } from "@/features/quick-panel/calibration/advanced/components/OuterCropHelpSheet";
import { ScreenshotGuide } from "@/features/quick-panel/calibration/advanced/components/ScreenshotGuide";
import { ThemeProvider } from "@/theme";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { AccessibilityInfo, Appearance, Dimensions } from "react-native";
import { withTiming } from "react-native-reanimated";
import i18n from "../i18next/i18next";

jest.mock("@/data/images", () => ({ images: { tutorialCorrect: "guide" } }));
jest.mock("react-native-reanimated", () => {
  const mock = jest.requireActual("react-native-reanimated/mock");
  return { ...mock, withTiming: jest.fn(mock.withTiming) };
});
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 34, bottom: 24, left: 0, right: 0 }),
}));

const original = Dimensions.get("window");

beforeEach(() => {
  jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(false);
});

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
  Dimensions.set({ window: original });
});

it("starts at the current step, follows reversals and stays still between panels", async () => {
  const header = (step: "grid" | "alignment", panel?: string) => (
    <CalibrationHeader step={step} panel={panel} target="combined" onBack={jest.fn()} />
  );
  const view = await render(header("grid"));
  expect(withTiming).not.toHaveBeenCalled();
  const timing = jest.mocked(withTiming).mockImplementationOnce(() => 0.8);
  await view.rerender(header("alignment", "Wi-Fi"));
  await view.rerender(header("alignment", "Bluetooth"));
  await view.rerender(header("grid"));
  expect(timing.mock.calls.map(([value, config]) => [value, config?.duration])).toEqual([
    [6 / 7, 250], [5 / 7, 250],
  ]);
  expect(screen.getByRole("progressbar").props.accessibilityValue.now).toBe(5);
});

it("updates a six-step counter immediately with reduced motion", async () => {
  jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
  const view = await render(<CalibrationHeader step="controls" target="controls" onBack={jest.fn()} />);
  await view.rerender(<CalibrationHeader step="grid" target="controls" onBack={jest.fn()} />);
  expect(screen.getByRole("progressbar").props.accessibilityValue).toMatchObject({ now: 4, max: 6 });
  expect(withTiming).not.toHaveBeenCalled();
});

for (const scheme of ["light", "dark"] as const) {
  it.each([
    ["es", 320, 40], ["en", 390, 20], ["zh", 600, 20],
  ] as const)("keeps alignment feedback in the instruction slot in " + scheme + " %s at %i dp", async (locale, width, height) => {
    Dimensions.set({ window: { ...original, width, fontScale: 1 } });
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue(scheme);
    await i18n.changeLanguage(locale);
    const instruction = i18n.t("advancedCalibration.panelSubtitle");
    const message = i18n.t("advancedCalibration.panelOverlapNotice", { other: "Wi-Fi" });
    const header = (alignmentError?: string) => (
      <ThemeProvider>
        <CalibrationHeader step="alignment" target="combined" panel="Bluetooth"
          alignmentError={alignmentError} onBack={jest.fn()} />
      </ThemeProvider>
    );
    const view = await render(header());
    expect(screen.getByText(instruction)).toHaveStyle({ height });
    await view.rerender(header(message));
    expect(screen.queryByText(instruction)).toBeNull();
    expect(screen.getByText(message)).toHaveStyle({ height });
    expect(screen.getByRole("alert")).toHaveTextContent(message);
  });

  it.each([
    ["es", 320, 568], ["en", 390, 844], ["zh", 600, 960],
  ] as const)("keeps localized actions and progress in " + scheme + " %s at %i dp", async (locale, width, height) => {
    Dimensions.set({ window: { ...original, width, height, fontScale: 1 } });
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue(scheme);
    await i18n.changeLanguage(locale);
    const onHelp = jest.fn();
    const onBack = jest.fn();
    const view = await render(
      <ThemeProvider>
        <CalibrationHeader step="import" target="combined" onBack={onBack} />
        <ScreenshotGuide busy={false} failed />
      </ThemeProvider>,
    );
    expect(screen.getByText(i18n.t("setup.failed"))).toBeTruthy();
    expect(screen.getByText(i18n.t("setup.retry"))).toBeTruthy();
    expect(screen.getByRole("progressbar").props.accessibilityValue).toMatchObject({ now: 1, max: 7 });
    expect(screen.queryByTestId("calibration-header-help")).toBeNull();
    await view.rerender(
      <ThemeProvider>
        <CalibrationHeader step="outer" target="combined" onBack={onBack} onHelp={onHelp} />
      </ThemeProvider>,
    );
    expect(screen.getByText(i18n.t("mode.combined"))).toBeTruthy();
    expect(screen.getByText(i18n.t("setup.step", { current: 2, total: 7 }))).toBeTruthy();
    await fireEvent.press(screen.getByTestId("calibration-header-back"));
    await fireEvent.press(screen.getByRole("button", { name: i18n.t("mode.help") }));
    expect(onHelp).toHaveBeenCalledTimes(1);
    expect(onBack).toHaveBeenCalledTimes(1);
    const close = jest.fn();
    await view.rerender(<ThemeProvider><OuterCropHelpSheet onClose={close} /></ThemeProvider>);
    expect(screen.getByText(i18n.t("setup.goodBody"))).toBeTruthy();
    expect(screen.getByText(i18n.t("setup.avoidBody"))).toBeTruthy();
    await fireEvent.press(screen.getByRole("button", { name: i18n.t("mode.gotIt") }));
    expect(close).toHaveBeenCalledTimes(1);
  });
}
