import { CalibrationHeader } from "@/features/quick-panel/calibration/advanced/components/CalibrationHeader";
import { OuterCropHelpSheet } from "@/features/quick-panel/calibration/advanced/components/OuterCropHelpSheet";
import { ScreenshotGuide } from "@/features/quick-panel/calibration/advanced/components/ScreenshotGuide";
import { ThemeProvider } from "@/theme";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Appearance, Dimensions } from "react-native";
import i18n from "../i18next/i18next";

jest.mock("@/data/images", () => ({ images: { tutorialCorrect: "guide" } }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 34, bottom: 24, left: 0, right: 0 }),
}));

const original = Dimensions.get("window");

afterEach(() => {
  jest.restoreAllMocks();
  Dimensions.set({ window: original });
});

for (const scheme of ["light", "dark"] as const) {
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
