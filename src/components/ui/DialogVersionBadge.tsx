import { useAppTheme } from "@/theme";
import { useId, useState } from "react";
import { type LayoutChangeEvent, StyleSheet, View } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import { AppText } from "./AppText";

export interface DialogVersionBadgeProps {
  label: string;
  testID?: string;
}

const BADGE_FONT_SIZE = 16;
const BADGE_LINE_HEIGHT = 22;
const SVG_BASELINE_RATIO = 0.765;

export function DialogVersionBadge({ label, testID }: DialogVersionBadgeProps) {
  const { typography, versionBadgeGradient } = useAppTheme();
  const rawGradientId = useId();
  const gradientId = `dialog-version-badge-${rawGradientId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [size, setSize] = useState({ height: 0, width: 0 });

  const handleLayout = (event: LayoutChangeEvent) => {
    const { height, width } = event.nativeEvent.layout;
    if (width <= 0 || height <= 0) {
      return;
    }
    setSize((current) =>
      Math.abs(current.width - width) < 0.5 &&
      Math.abs(current.height - height) < 0.5
        ? current
        : { height, width },
    );
  };

  const hasMeasuredSize = size.width > 0 && size.height > 0;
  const svgWidth = Math.ceil(size.width) + 2;
  const svgHeight = Math.max(BADGE_LINE_HEIGHT, Math.ceil(size.height));
  const [startColor, middleColor, endColor] = versionBadgeGradient.colors;

  return (
    <View
      onLayout={handleLayout}
      style={{
        alignItems: "center",
        flexShrink: 0,
        justifyContent: "center",
      }}
      testID={testID}
    >
      <AppText
        numberOfLines={1}
        style={{
          color: middleColor,
          fontSize: BADGE_FONT_SIZE,
          fontWeight: "700",
          lineHeight: BADGE_LINE_HEIGHT,
          opacity: hasMeasuredSize ? 0 : 1,
        }}
        tabularNums
        variant="action"
      >
        {label}
      </AppText>
      {hasMeasuredSize ? (
        <Svg
          accessibilityElementsHidden
          height={svgHeight}
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
          width={svgWidth}
        >
          <Defs>
            <LinearGradient
              gradientUnits="userSpaceOnUse"
              id={gradientId}
              x1={versionBadgeGradient.start.x * size.width}
              x2={versionBadgeGradient.end.x * size.width}
              y1={versionBadgeGradient.start.y * svgHeight}
              y2={versionBadgeGradient.end.y * svgHeight}
            >
              <Stop offset="0%" stopColor={startColor} />
              <Stop offset="50%" stopColor={middleColor} />
              <Stop offset="100%" stopColor={endColor} />
            </LinearGradient>
          </Defs>
          <SvgText
            fill={`url(#${gradientId})`}
            fontFamily={typography.action.fontFamily}
            fontSize={BADGE_FONT_SIZE}
            fontWeight="700"
            x={0}
            y={Math.round(svgHeight * SVG_BASELINE_RATIO * 10) / 10}
          >
            {label}
          </SvgText>
        </Svg>
      ) : null}
    </View>
  );
}
