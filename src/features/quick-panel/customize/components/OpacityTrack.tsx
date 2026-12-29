import { useAppTheme } from "@/theme";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

function buildCheckerPath(trackWidth: number): string {
  const cell = 4;
  const cols = Math.max(1, Math.ceil(trackWidth / cell));
  let path = "";
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      if ((row + col) % 2 === 0) {
        path += `M${col * cell},${row * cell}h${cell}v${cell}h-${cell}Z`;
      }
    }
  }
  return path;
}

interface OpacityTrackProps {
  displayValue: number;
  trackWidth: number;
}

export function OpacityTrack({ displayValue, trackWidth }: OpacityTrackProps) {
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
        {trackWidth > 0 ? (
          <Svg
            height={8}
            style={StyleSheet.absoluteFill}
            width={trackWidth}
          >
            <Path d={buildCheckerPath(trackWidth)} fill={checkerAlt} />
          </Svg>
        ) : null}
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
