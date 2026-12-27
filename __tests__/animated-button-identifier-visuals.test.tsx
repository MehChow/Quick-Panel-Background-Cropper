import { AnimatedButtonIdentifierVisuals } from "@/features/quick-panel/customize/components/AnimatedButtonIdentifierVisuals";
import { render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { useSharedValue } from "react-native-reanimated";

jest.mock("@react-native-vector-icons/lucide", () => {
  const React = jest.requireActual("react");
  const { Text } = jest.requireActual("react-native");
  return {
    Lucide: (props: Record<string, unknown>) =>
      React.createElement(Text, { ...props, testID: "mock-lucide" }),
  };
});

function CornerVisuals({
  contentMode = "both",
  circleAlpha = 0.82,
  iconAlpha = 1,
  labelAlpha = 0.95,
}: {
  contentMode?: "both" | "icon" | "none";
  circleAlpha?: number;
  iconAlpha?: number;
  labelAlpha?: number;
}) {
  const circleColor = useSharedValue("#D5BDF7");
  const circleOpacity = useSharedValue(circleAlpha);
  const iconColor = useSharedValue("#2E1C45");
  const iconOpacity = useSharedValue(iconAlpha);
  const labelColor = useSharedValue("#FFDAA8");
  const labelOpacity = useSharedValue(labelAlpha);
  return (
    <AnimatedButtonIdentifierVisuals
      appearance={{
        circleColor,
        circleOpacity,
        iconColor,
        iconOpacity,
        labelColor,
        labelOpacity,
      }}
      contentMode={contentMode}
      identifier={{
        columnSpan: 3,
        iconName: "zap",
        referenceCellSize: 50,
        rowSpan: 3,
      }}
      label="Shazam"
      layout={{
        apartMaxLabelWidth: 0,
        apartMaxPadding: 21,
        apartMinPadding: 4,
        bounds: { height: 150, width: 150, x: 0, y: 0 },
        cornerLabelInset: 2,
        cornerPadding: 7,
        fontSize: 9,
        gap: 4,
        iconBackgroundSize: 29.75,
        iconSize: 17,
        inset: 7,
        kind: "corner",
        maxLabelWidth: 134,
        minimumFontScale: 0.7,
        showLabel: true,
      }}
    />
  );
}

describe("AnimatedButtonIdentifierVisuals", () => {
  it("hides corner text in Icon mode while keeping the icon", async () => {
    const screen = await render(<CornerVisuals contentMode="icon" />);

    expect(screen.getByTestId("button-identifier-icon-background")).toBeTruthy();
    expect(screen.queryByText("Shazam")).toBeNull();
  });

  it("renders independent per-part colors and opacities without hiding the icon at 0% circle opacity", async () => {
    const screen = await render(
      <CornerVisuals circleAlpha={0} iconAlpha={0.9} labelAlpha={0.65} />,
    );

    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-icon-background").props.style,
    )).toMatchObject({ backgroundColor: "#D5BDF7", opacity: 0 });
    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-icon-glyph").props.style,
    )).toMatchObject({ opacity: 0.9 });
    expect(screen.getByTestId("mock-lucide").props.animatedProps).toMatchObject({
      color: "#2E1C45",
    });
    expect(StyleSheet.flatten(screen.getByText("Shazam").props.style)).toMatchObject({
      color: "#FFDAA8",
      opacity: 0.65,
    });
  });

  it("keeps NxM labels fitted, shadow-free, and anchored at the bottom-right", async () => {
    const screen = await render(<CornerVisuals />);
    const label = screen.getByText("Shazam");
    const labelStyle = StyleSheet.flatten(label.props.style);
    const iconStyle = StyleSheet.flatten(
      screen.getByTestId("mock-lucide").props.style,
    );

    expect(label.props).toMatchObject({
      adjustsFontSizeToFit: true,
      allowFontScaling: false,
      ellipsizeMode: "tail",
      maxFontSizeMultiplier: 1,
      minimumFontScale: 0.7,
      numberOfLines: 1,
    });
    expect(labelStyle).toMatchObject({
      alignSelf: "flex-end",
      color: "#FFDAA8",
      fontFamily: "Inter",
      fontSize: 9,
      fontWeight: "600",
      marginBottom: 2,
      marginRight: 2,
      maxWidth: 134,
      opacity: 0.95,
      textAlign: "right",
    });
    expect(labelStyle.lineHeight).toBeCloseTo(10.8);
    expect(labelStyle.textShadowColor).toBeUndefined();
    expect(labelStyle.textShadowOffset).toBeUndefined();
    expect(labelStyle.textShadowRadius).toBeUndefined();
    expect(iconStyle?.textShadowColor).toBeUndefined();
  });
});
