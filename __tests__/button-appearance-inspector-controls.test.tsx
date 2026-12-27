import { ButtonAppearancePreviewStage } from "@/features/quick-panel/customize/components/ButtonAppearancePreviewStage";
import type { InspectableButtonPanel } from "@/features/quick-panel/customize/focused-button-inspector";
import { defaultButtonIdentifierAppearance } from "@/features/quick-panel/model/button-identifier-color";
import type { QuickPanelPreset } from "@/features/quick-panel/model/types";
import { fireEvent, render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { useSharedValue } from "react-native-reanimated";

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

jest.mock("@react-native-vector-icons/lucide", () => ({
  Lucide: () => null,
}));

jest.mock(
  "@/features/quick-panel/customize/components/FocusedButtonAppearancePreview",
  () => {
    const React = jest.requireActual("react");
    const { View } = jest.requireActual("react-native");
    return {
      APPEARANCE_PREVIEW_STAGE_HEIGHT: 96,
      FocusedButtonAppearancePreview: (props: Record<string, unknown>) =>
        React.createElement(View, { ...props, testID: "focused-preview" }),
    };
  },
);

const samplePanel: InspectableButtonPanel = {
  id: "button-1",
  label: "Wi-Fi",
  fileName: "01-wi-fi.png",
  family: "button",
  rect: { x: 0, y: 0, width: 160, height: 80, radius: 40 },
  buttonIdentifier: {
    columnSpan: 2,
    iconName: "wifi",
    referenceCellSize: 80,
    rowSpan: 1,
  },
};

const preset: QuickPanelPreset = {
  id: "buttons",
  label: "Buttons",
  mode: "advanced",
  width: 300,
  height: 600,
  customizationArea: { x: 0, y: 0, width: 300, height: 600, radius: 0 },
  panels: { "button-1": samplePanel },
  visualOrder: ["button-1"],
  goodLockOrder: ["button-1"],
};

function StageHarness({
  panel,
  total,
  onPrevious = jest.fn(),
  onNext = jest.fn(),
}: {
  panel: InspectableButtonPanel | undefined;
  total: number;
  onPrevious?: () => void;
  onNext?: () => void;
}) {
  const circleColor = useSharedValue("#666666");
  const circleOpacity = useSharedValue(0.7);
  const iconColor = useSharedValue("#FFFFFF");
  const iconOpacity = useSharedValue(0.7);
  const labelColor = useSharedValue("#666666");
  const labelOpacity = useSharedValue(0.7);
  return (
    <ButtonAppearancePreviewStage
      animatedAppearance={{
        circleColor,
        circleOpacity,
        iconColor,
        iconOpacity,
        labelColor,
        labelOpacity,
      }}
      appearance={defaultButtonIdentifierAppearance}
      buttonIdentifierContentMode="both"
      buttonPanelOpacity={0.78}
      focusedIndex={0}
      identifierPositions={{ horizontal: 0.5, vertical: 0.5 }}
      image={{ uri: "file:///img.png", width: 100, height: 100 }}
      onNext={onNext}
      onPrevious={onPrevious}
      panel={panel}
      preset={preset}
      previewUri="file:///preview.png"
      total={total}
      transform={{ x: 0, y: 0, scale: 1 }}
    />
  );
}

describe("ButtonAppearancePreviewStage", () => {
  it("renders 48dp cycling arrows, fixed 96dp stage and pagination dots for multiple Buttons", async () => {
    const onPrevious = jest.fn();
    const onNext = jest.fn();
    const screen = await render(
      <StageHarness
        onNext={onNext}
        onPrevious={onPrevious}
        panel={samplePanel}
        total={3}
      />,
    );

    expect(StyleSheet.flatten(
      screen.getByTestId("button-appearance-preview-stage").props.style,
    )).toMatchObject({ height: 96 });
    expect(
      screen.getByTestId("button-appearance-dots", { includeHiddenElements: true }),
    ).toBeTruthy();

    await fireEvent.press(screen.getByTestId("button-appearance-previous"));
    await fireEvent.press(screen.getByTestId("button-appearance-next"));
    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it("omits cycling arrows and dots for a single Button", async () => {
    const screen = await render(<StageHarness panel={samplePanel} total={1} />);

    expect(screen.queryByTestId("button-appearance-previous")).toBeNull();
    expect(screen.queryByTestId("button-appearance-next")).toBeNull();
    expect(screen.queryByTestId("button-appearance-dots")).toBeNull();
  });

  it("renders the E4 Preview unavailable card when no Button panel is available", async () => {
    const screen = await render(<StageHarness panel={undefined} total={0} />);

    expect(screen.getByTestId("button-appearance-unavailable")).toBeTruthy();
    expect(screen.getByText("customize.buttonAppearanceUnavailable")).toBeTruthy();
    expect(screen.getByText("customize.buttonAppearanceUnavailableHint")).toBeTruthy();
  });
});
