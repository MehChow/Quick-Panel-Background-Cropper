import { darkTheme } from "@/theme";
import { View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import type { SharedValue } from "react-native-reanimated";
import type { PanelId, PanelRect } from "../../../model/types";
import type { HandlePosition } from "../../shared/calibration-rect";
import type { AdvancedSnapGrid } from "../advanced-grid";
import type { SnapSensitivity } from "../../../model/snap-sensitivity";
import { useAdvancedPanelResizeGesture } from "../hooks/useAdvancedPanelResizeGesture";

interface Props {
  color?: string;
  draftRect: SharedValue<PanelRect>;
  gestureToken: SharedValue<number>;
  grid: AdvancedSnapGrid;
  label: PanelId;
  outerRect: PanelRect;
  position: HandlePosition;
  rect: PanelRect;
  scale: number;
  snapSensitivity: SnapSensitivity;
  onGestureBegin: (panelId: PanelId, token: number) => void;
  onGestureCommit: (panelId: PanelId, token: number, rect: PanelRect) => void;
}

export function AdvancedPanelResizeHandle(props: Props) {
  const gesture = useAdvancedPanelResizeGesture(props);
  return (
    <GestureDetector gesture={gesture}>
      <View
        className="absolute items-center justify-center"
        style={{ ...getStyle(props.position), zIndex: 3 }}
        testID={isCorner(props.position) ? `panel-handle-${props.position}` : undefined}
      >
        {isCorner(props.position) ? (
          <View
            style={{
              backgroundColor: props.color ?? darkTheme.calibration.overlay.control,
              borderColor: darkTheme.colors.canvas,
              borderRadius: 6,
              borderWidth: 2,
              height: 12,
              width: 12,
            }}
          />
        ) : null}
      </View>
    </GestureDetector>
  );
}

function getStyle(position: HandlePosition) {
  const offset = -15;
  const size = 28;
  if (position === "topLeft") return { height: size, left: offset, top: offset, width: size };
  if (position === "topRight") return { height: size, right: offset, top: offset, width: size };
  if (position === "bottomLeft") return { bottom: offset, height: size, left: offset, width: size };
  if (position === "top") return { height: size, left: 14, right: 14, top: offset };
  if (position === "right") return { bottom: 14, right: offset, top: 14, width: size };
  if (position === "bottom") return { bottom: offset, height: size, left: 14, right: 14 };
  if (position === "left") return { bottom: 14, left: offset, top: 14, width: size };
  return { bottom: offset, height: size, right: offset, width: size };
}

function isCorner(position: HandlePosition) {
  return position === "topLeft" ||
    position === "topRight" ||
    position === "bottomLeft" ||
    position === "bottomRight";
}
