import { useAppTheme } from "@/theme";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, Pattern, Rect } from "react-native-svg";

interface OpacityTrackProps {
  displayValue: number;
  trackWidth?: number;
}

export function OpacityTrack({ displayValue }: OpacityTrackProps) {
  const { colors, isDark } = useAppTheme();
  const checkerBase = isDark ? "#2A2438" : "#EFE6D8";
  const checkerAlt = isDark ? "#453D58" : "#CBBBA6";

  return (
    <View pointerEvents="none" style={{ height: 8, width: "100%" }}>
      <View
        style={{
          backgroundColor: checkerBase,
          borderRadius: 4,
          height: 8,
          overflow: "hidden",
          width: "100%",
        }}
      >
        <Svg height={8} style={StyleSheet.absoluteFill} width="100%">
          <Defs>
            <Pattern
              height={8}
              id="opacity-checker"
              patternUnits="userSpaceOnUse"
              width={8}
            >
              <Rect fill={checkerAlt} height={4} width={4} x={0} y={0} />
              <Rect fill={checkerAlt} height={4} width={4} x={4} y={4} />
            </Pattern>
          </Defs>
          <Rect fill="url(#opacity-checker)" height={8} width="100%" />
        </Svg>
        <LinearGradient
          colors={["transparent", colors.highlight]}
          end={{ x: 1, y: 0.5 }}
          start={{ x: 0, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <View
        style={{
          backgroundColor: colors.action,
          borderColor: colors.onAction,
          borderRadius: 12,
          borderWidth: 2,
          height: 24,
          left: `${displayValue}%`,
          marginLeft: -12,
          position: "absolute",
          top: -8,
          width: 24,
        }}
      />
    </View>
  );
}
