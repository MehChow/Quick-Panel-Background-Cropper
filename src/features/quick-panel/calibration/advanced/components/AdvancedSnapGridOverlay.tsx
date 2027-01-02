import { darkTheme } from "@/theme";
import { View } from "react-native";
import type { PanelRect } from "../../../model/types";
import { getSnapGridPoints, type AdvancedSnapGrid } from "../advanced-grid";

interface Props {
  grid: AdvancedSnapGrid;
  outerRect: PanelRect;
  scale: number;
}

const DOT_DIAMETER = 6;
const DOT_RADIUS = DOT_DIAMETER / 2;

export function AdvancedSnapGridOverlay({ grid, outerRect, scale }: Props) {
  const points = getSnapGridPoints(outerRect, grid);

  return (
    <View
      pointerEvents="none"
      style={{ bottom: 0, left: 0, position: "absolute", right: 0, top: 0 }}
      testID="advanced-snap-grid-overlay"
    >
      {points.map((point, index) => (
        <View
          key={`${index}-${point.x}-${point.y}`}
          style={{
            backgroundColor: darkTheme.colors.highlight,
            borderRadius: DOT_RADIUS,
            height: DOT_DIAMETER,
            left: point.x * scale - DOT_RADIUS,
            position: "absolute",
            top: point.y * scale - DOT_RADIUS,
            width: DOT_DIAMETER,
          }}
          testID={`snap-grid-dot-${index}`}
        />
      ))}
    </View>
  );
}
