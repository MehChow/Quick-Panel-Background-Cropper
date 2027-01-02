import {
  APPEARANCE_PREVIEW_STAGE_HEIGHT,
  FocusedButtonAppearancePreview,
} from "@/features/quick-panel/customize/components/FocusedButtonAppearancePreview";
import type { InspectableButtonPanel } from "@/features/quick-panel/customize/focused-button-inspector";
import type { QuickPanelPreset } from "@/features/quick-panel/model/types";
import { fireEvent, render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, values?: Record<string, string>) =>
      key === "customize.buttonAppearancePreview"
        ? `${values?.label} appearance preview`
        : key,
  }),
}));

jest.mock(
  "@/features/quick-panel/customize/components/QuickPanelPreviewStage",
  () => {
    const React = jest.requireActual("react");
    const { View } = jest.requireActual("react-native");
    return {
      QuickPanelPreviewStage: (props: Record<string, unknown>) =>
        React.createElement(View, { ...props, testID: "focused-button-preview-stage" }),
    };
  },
);

const panel = (rect: InspectableButtonPanel["rect"]): InspectableButtonPanel => ({
  id: "button-1",
  label: "Wi-Fi",
  fileName: "01-button-wi-fi.png",
  family: "button",
  rect,
  buttonIdentifier: {
    columnSpan: 2,
    iconName: "wifi",
    referenceCellSize: 80,
    rowSpan: 2,
  },
});

const currentPanel = panel({
  x: 20,
  y: 30,
  width: 160,
  height: 80,
  radius: 40,
});
const preset: QuickPanelPreset = {
  id: "buttons",
  label: "Buttons",
  width: 300,
  height: 600,
  customizationArea: { x: 0, y: 0, width: 300, height: 600, radius: 0 },
  panels: { "button-1": currentPanel },
  visualOrder: ["button-1"],
  goodLockOrder: ["button-1"],
};

const appearance = {
  circle: { color: "#666666", opacity: 70 },
  icon: { color: "#D9CCFF", opacity: 100 },
  label: { color: "#FFDAA8", opacity: 95 },
};

const props = {
  appearance,
  buttonPanelOpacity: 0.42,
  identifierPositions: {
    arrangement: "apart" as const,
    horizontal: 0.23,
    horizontalPadding: 0.35,
    vertical: 0.77,
  },
  image: { uri: "file://image", width: 100, height: 100 },
  panel: currentPanel,
  preset,
  previewUri: "file://preview",
  buttonIdentifierContentMode: "icon" as const,
  transform: { x: 12, y: -8, scale: 1.4 },
};

describe("FocusedButtonAppearancePreview", () => {
  it("fits a horizontal Button inside the fixed 96dp preview stage", async () => {
    const screen = await render(<FocusedButtonAppearancePreview {...props} />);
    // Mounts immediately on render #1 before onLayout fires so the preview does not pop in late.
    expect(screen.getByTestId("focused-button-preview-stage")).toBeTruthy();
    expect(StyleSheet.flatten(
      screen.getByTestId("focused-button-appearance-preview").props.style,
    )).toMatchObject({ height: APPEARANCE_PREVIEW_STAGE_HEIGHT });
    await fireEvent(
      screen.getByTestId("focused-button-appearance-preview"),
      "layout",
      { nativeEvent: { layout: { width: 246, height: 96 } } },
    );

    expect(screen.getByTestId("focused-button-preview-stage").props).toMatchObject({
      buttonIdentifierAppearance: appearance,
      buttonPanelOpacity: 0.42,
      identifierPositions: props.identifierPositions,
      layoutScale: 1.2,
      previewFrame: currentPanel.rect,
      previewRatio: 2,
      previewScale: 1.2,
      previewUri: "file://preview",
      previewWidth: 192,
      showAppGradientBackground: true,
      buttonIdentifierContentMode: "icon",
      transform: { x: 12, y: -8, scale: 1.4 },
    });
    expect(screen.getByTestId("focused-button-preview-stage").props.preset)
      .toMatchObject({ visualOrder: ["button-1"], goodLockOrder: ["button-1"] });
    expect(
      screen.getByTestId("focused-button-appearance-preview").props.accessibilityLabel,
    ).toBe("Wi-Fi appearance preview");
  });

  it("keeps the 96dp stage fixed for 2x2 multi-row panels (E5b) and tall Buttons", async () => {
    const squarePanel = panel({
      x: 20,
      y: 30,
      width: 160,
      height: 160,
      radius: 40,
    });
    const screen = await render(
      <FocusedButtonAppearancePreview {...props} panel={squarePanel} />,
    );
    await fireEvent(
      screen.getByTestId("focused-button-appearance-preview"),
      "layout",
      { nativeEvent: { layout: { width: 246, height: 96 } } },
    );

    expect(screen.getByTestId("focused-button-preview-stage").props).toMatchObject({
      layoutScale: 0.6,
      previewWidth: 96,
      previewRatio: 1,
      previewFrame: squarePanel.rect,
    });
  });
});
