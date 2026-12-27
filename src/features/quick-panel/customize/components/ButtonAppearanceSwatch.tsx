import { useAppTheme } from "@/theme";
import { View } from "react-native";
import Svg, { Rect } from "react-native-svg";
import {
  getSwatchRelativeLuminance,
  isDarkSwatchColor,
} from "../../model/button-identifier-color";

interface ButtonAppearanceSwatchProps {
  color: string;
  opacity?: number;
  size: number;
  testID?: string;
}

export function ButtonAppearanceSwatch({
  color,
  opacity = 100,
  size,
  testID,
}: ButtonAppearanceSwatchProps) {
  const { colors, isDark } = useAppTheme();
  const radius = size / 2;

  if (opacity <= 0) {
    const cell = Math.max(3, Math.round(size / 4));
    const cols = Math.ceil(size / cell);
    const lightSquare = isDark ? "#8B81A0" : "#FAF4EB";
    const darkSquare = isDark ? "#332C44" : "#B5A18A";
    const cells: { key: string; x: number; y: number; fill: string }[] = [];
    for (let row = 0; row < cols; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        cells.push({
          key: `${row}-${col}`,
          x: col * cell,
          y: row * cell,
          fill: (row + col) % 2 === 0 ? lightSquare : darkSquare,
        });
      }
    }
    return (
      <View
        testID={testID}
        style={{
          borderColor: colors.secondary,
          borderRadius: radius,
          borderWidth: 1,
          height: size,
          overflow: "hidden",
          width: size,
        }}
      >
        <Svg height={size} width={size}>
          {cells.map((square) => (
            <Rect
              key={square.key}
              fill={square.fill}
              height={cell}
              width={cell}
              x={square.x}
              y={square.y}
            />
          ))}
        </Svg>
      </View>
    );
  }

  const darkFill = isDarkSwatchColor(color);
  const veryLightFill = getSwatchRelativeLuminance(color) > 0.78;
  const borderWidth = darkFill ? 1.5 : veryLightFill && !isDark ? 1 : 0;
  const borderColor = darkFill
    ? colors.secondary
    : veryLightFill && !isDark
      ? colors.borderStrong
      : "transparent";

  return (
    <View
      testID={testID}
      style={{
        backgroundColor: color,
        borderColor,
        borderRadius: radius,
        borderWidth,
        height: size,
        width: size,
      }}
    />
  );
}
