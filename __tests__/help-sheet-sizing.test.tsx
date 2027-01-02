import React from "react";
import { cleanup, render, screen } from "@testing-library/react-native";
import { Dimensions } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "@/theme";
import { OuterCropHelpSheet } from "@/features/quick-panel/calibration/advanced/components/OuterCropHelpSheet";
import { AdvancedGridSheet } from "@/features/quick-panel/calibration/advanced/AdvancedGridSheet";
import { PanelAlignmentHelpSheet } from "@/features/quick-panel/shared/PanelAlignmentHelpSheet";
import { PanelReviewHelpSheet } from "@/features/quick-panel/shared/PanelReviewHelpSheet";

const safeAreaMetrics = {
  frame: { height: 915, width: 412, x: 0, y: 0 },
  insets: { bottom: 24, left: 0, right: 0, top: 0 },
};

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: { resolvedLanguage: "en" },
    t: (key: string) => key,
  }),
}));

jest.mock("@/data/images", () => ({ images: { tutorialCorrect: 1 } }));

describe("help sheet sizing", () => {
  const original = Dimensions.get("window");
  afterEach(async () => {
    await cleanup();
    Dimensions.set({ window: original });
  });

  it.each([320, 412, 884])("fits both outer crop examples at %i dp", async (width) => {
    Dimensions.set({ window: { width, height: 915, fontScale: 1, scale: 1 } });
    await renderWithSafeArea(<ThemeProvider><OuterCropHelpSheet onClose={jest.fn()} /></ThemeProvider>);
    for (const key of ["setup.good", "setup.avoid"]) {
      const card = screen.getByText(key).parent!;
      expect(card.props.style.width * 2 + 12).toBe(Math.min(520, width - 48));
    }
    expect(screen.getByText("mode.gotIt")).toBeTruthy();
  });

  it("renders the grid tutorial inside shared AppBottomSheet", async () => {
    await renderWithSafeArea(
      <ThemeProvider>
        <AdvancedGridSheet onClose={jest.fn()} target="controls" />
      </ThemeProvider>,
    );

    expect(screen.getByText("advancedCalibration.gridSheetTitle")).toBeTruthy();
    expect(screen.getByText("advancedCalibration.gridSheetSubtitle")).toBeTruthy();
    expect(screen.getByTestId("grid-help-card-columns")).toBeTruthy();
    expect(screen.getByTestId("grid-help-card-rows")).toBeTruthy();
  });

  it("uses Button-specific grid guidance for the Buttons target", async () => {
    await renderWithSafeArea(
      <ThemeProvider>
        <AdvancedGridSheet onClose={jest.fn()} target="buttons" />
      </ThemeProvider>,
    );

    expect(
      screen.getByText("advancedCalibration.buttonGridSheetSubtitle"),
    ).toBeTruthy();
  });

  it("renders R4 alignment help inside shared AppBottomSheet", async () => {
    await renderWithSafeArea(
      <ThemeProvider>
        <PanelAlignmentHelpSheet onClose={jest.fn()} target="buttons" />
      </ThemeProvider>,
    );

    expect(screen.getByText("advancedCalibration.panelHelpTitle")).toBeTruthy();
    expect(screen.getByText("advancedCalibration.panelHelpBody")).toBeTruthy();
    expect(screen.getByTestId("alignment-help-card-good")).toBeTruthy();
    expect(screen.getByTestId("alignment-help-card-avoid")).toBeTruthy();
    expect(screen.getByText("mode.gotIt")).toBeTruthy();
  });

  it("renders R7 review help inside shared AppBottomSheet", async () => {
    await renderWithSafeArea(
      <ThemeProvider>
        <PanelReviewHelpSheet onClose={jest.fn()} />
      </ThemeProvider>,
    );

    expect(screen.getByText("advancedCalibration.reviewHelpTitle")).toBeTruthy();
    expect(screen.getByText("advancedCalibration.reviewHelpBody")).toBeTruthy();
    expect(screen.getByTestId("review-help-card-good")).toBeTruthy();
    expect(screen.getByTestId("review-help-card-tooHigh")).toBeTruthy();
    expect(screen.getByText("mode.gotIt")).toBeTruthy();
  });
});

async function renderWithSafeArea(children: React.ReactElement) {
  return await render(
    <SafeAreaProvider initialMetrics={safeAreaMetrics}>
      {children}
    </SafeAreaProvider>,
  );
}
