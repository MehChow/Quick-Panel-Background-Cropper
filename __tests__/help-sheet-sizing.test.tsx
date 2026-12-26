import React from "react";
import { render, screen } from "@testing-library/react-native";
import * as ReactNative from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "@/theme";
import { CalibrationHelpSheet } from "@/features/quick-panel/shared/CalibrationHelpSheet";
import { AdvancedGridSheet } from "@/features/quick-panel/calibration/advanced/AdvancedGridSheet";
import { PanelAlignmentHelpSheet } from "@/features/quick-panel/shared/PanelAlignmentHelpSheet";
import { PanelReviewHelpSheet } from "@/features/quick-panel/shared/PanelReviewHelpSheet";

const mockBottomSheet = jest.fn();
const mockBottomSheetScrollView = jest.fn();
const mockBottomSheetView = jest.fn();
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

jest.mock("@gorhom/bottom-sheet", () => {
  const React = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");

  function BottomSheet(props: { children?: React.ReactNode }) {
    mockBottomSheet(props);
    return <>{props.children}</>;
  }

  return {
    __esModule: true,
    default: BottomSheet,
    BottomSheetBackdrop: () => null,
    BottomSheetFlatList: () => null,
    BottomSheetScrollView: ({ children }: { children?: React.ReactNode }) => {
      mockBottomSheetScrollView();
      return <View>{children}</View>;
    },
    BottomSheetView: ({ children }: { children?: React.ReactNode }) => {
      mockBottomSheetView();
      return <View>{children}</View>;
    },
  };
});

jest.mock("@/features/quick-panel/shared/CalibrationOuterTips", () => ({
  CalibrationOuterTips: () => {
    const React = jest.requireActual("react");
    const { Text } = jest.requireActual("react-native");
    return React.createElement(Text, null, "outer-tips");
  },
}));

jest.mock("@/features/quick-panel/shared/CalibrationOuterExample", () => ({
  CalibrationOuterExample: () => {
    const React = jest.requireActual("react");
    const { Text } = jest.requireActual("react-native");
    return React.createElement(Text, null, "outer-example");
  },
}));

jest.mock("@/features/quick-panel/shared/HelpSheetZoomImage", () => ({
  HelpSheetZoomImage: () => null,
}));

jest.mock("@/data/images", () => ({
  images: {
    tutorialCorrect: 1,
  },
}));

describe("help sheet sizing", () => {
  beforeEach(() => {
    mockBottomSheet.mockClear();
    mockBottomSheetScrollView.mockClear();
    mockBottomSheetView.mockClear();
    jest.spyOn(ReactNative, "useWindowDimensions").mockReturnValue({
      fontScale: 1,
      height: 915,
      scale: 1,
      width: 412,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("uses content-fit sizing for the advanced calibration help sheet", async () => {
    await renderWithSafeArea(<CalibrationHelpSheet onClose={jest.fn()} />);

    expect(mockBottomSheet).toHaveBeenCalledTimes(1);
    const props = mockBottomSheet.mock.calls[0]?.[0];

    expect(props?.enableDynamicSizing).toBe(true);
    expect(props?.maxDynamicContentSize).toBe(720);
    expect(props?.snapPoints).toBeUndefined();
    expect(mockBottomSheetScrollView).toHaveBeenCalledTimes(1);
    expect(mockBottomSheetView).not.toHaveBeenCalled();
    expect(screen.getByText("outer-tips")).toBeTruthy();
    expect(screen.getByText("outer-example")).toBeTruthy();
  });

  it("renders the grid tutorial inside shared AppBottomSheet without Gorhom", async () => {
    await renderWithSafeArea(
      <ThemeProvider>
        <AdvancedGridSheet onClose={jest.fn()} target="controls" />
      </ThemeProvider>,
    );

    expect(mockBottomSheet).not.toHaveBeenCalled();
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

  it("renders R4 alignment help inside shared AppBottomSheet without Gorhom", async () => {
    await renderWithSafeArea(
      <ThemeProvider>
        <PanelAlignmentHelpSheet onClose={jest.fn()} target="buttons" />
      </ThemeProvider>,
    );

    expect(mockBottomSheet).not.toHaveBeenCalled();
    expect(screen.getByText("advancedCalibration.panelHelpTitle")).toBeTruthy();
    expect(screen.getByText("advancedCalibration.panelHelpBody")).toBeTruthy();
    expect(screen.getByTestId("alignment-help-card-good")).toBeTruthy();
    expect(screen.getByTestId("alignment-help-card-avoid")).toBeTruthy();
    expect(screen.getByText("mode.gotIt")).toBeTruthy();
  });

  it("renders R7 review help inside shared AppBottomSheet without Gorhom", async () => {
    await renderWithSafeArea(
      <ThemeProvider>
        <PanelReviewHelpSheet onClose={jest.fn()} />
      </ThemeProvider>,
    );

    expect(mockBottomSheet).not.toHaveBeenCalled();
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
