import { useAppTheme } from "@/theme";
import { Image } from "expo-image";
import { useState } from "react";
import { View } from "react-native";
import type { SnapSensitivity } from "../../../model/snap-sensitivity";
import type { EditablePanelItem, PanelId, PanelRect, PanelRects, PickedImage } from "../../../model/types";
import type { AdvancedSnapGrid } from "../advanced-grid";
import { getVisiblePanelIds, isPanelPhase, type AdvancedCalibrationPhase } from "../advanced-steps";
import { clampCalibrationAreaRect, fitCalibrationArea } from "../calibration-area-geometry";
import { AdvancedPanelBox } from "./AdvancedPanelBox";
import { AdvancedSnapGridOverlay } from "./AdvancedSnapGridOverlay";

const canvasPadding = 12;
const gridStroke = 2;
const gridVerticalPadding = 8;

interface Props {
  grid: AdvancedSnapGrid;
  panelItems: EditablePanelItem[];
  outerRect: PanelRect;
  activePanelId?: PanelId | null;
  isGridPhase?: boolean;
  isReview?: boolean;
  visiblePanelIds?: PanelId[];
  phase?: AdvancedCalibrationPhase;
  panels: PanelRects;
  screenshot: PickedImage;
  snapSensitivity: SnapSensitivity;
  onGestureBegin: (panelId: PanelId, token: number) => void;
  onGestureCommit: (panelId: PanelId, token: number, rect: PanelRect) => void;
}

export function AdvancedPanelCanvas(props: Props) {
  const { calibration, radii } = useAppTheme();
  const [viewport, setViewport] = useState({ height: 0, width: 0 });
  const viewportRect = clampCalibrationAreaRect(props.outerRect, props.screenshot);
  const activeId = props.activePanelId ?? (props.phase && isPanelPhase(props.phase) ? props.phase : null);
  const panelIds = props.panelItems.map((item) => item.id);
  const visibleIds = props.visiblePanelIds ?? (props.phase ? getVisiblePanelIds(props.phase, panelIds) : []);
  const isReview = props.isReview ?? props.phase === "confirm";
  const isGridPhase = props.isGridPhase ?? props.phase === "grid";
  const insetX = isGridPhase ? gridStroke : canvasPadding;
  const insetY = isGridPhase ? gridVerticalPadding + gridStroke : canvasPadding;
  const { height: canvasHeight, scale, width: canvasWidth } = fitCalibrationArea(
    viewportRect,
    Math.max(viewport.width - insetX * 2, 0),
    Math.max(viewport.height - insetY * 2, 0),
  );
  const localOuterRect = toLocalRect(props.outerRect, viewportRect);
  const labels = Object.fromEntries(props.panelItems.map((item) => [item.id, item]));

  return (
    <View
      className="flex-1 items-center justify-center"
      onLayout={(event) => setViewport({ height: event.nativeEvent.layout.height, width: event.nativeEvent.layout.width })}
      style={isGridPhase ? { paddingVertical: gridVerticalPadding } : undefined}
    >
      <View
        style={{ height: canvasHeight, width: canvasWidth }}
        testID={isGridPhase ? "advanced-grid-canvas" : undefined}
      >
        <View
          style={{
            backgroundColor: "#000000",
            borderRadius: isGridPhase ? radii.small : 0,
            height: canvasHeight,
            overflow: "hidden",
            width: canvasWidth,
          }}
        >
          <Image
            source={{ uri: props.screenshot.uri }}
            contentFit="fill"
            style={{
              height: props.screenshot.height * scale,
              left: -viewportRect.x * scale,
              position: "absolute",
              top: -viewportRect.y * scale,
              width: props.screenshot.width * scale,
            }}
          />
          {!isGridPhase ? (
            <View pointerEvents="none" className="absolute inset-0 border-2 border-emerald-300 bg-emerald-300/5" />
          ) : null}
          {!isReview ? (
            <AdvancedSnapGridOverlay grid={props.grid} outerRect={localOuterRect} scale={scale} />
          ) : null}
          {visibleIds.map((id) => (
            <AdvancedPanelBox
              key={id}
              family={labels[id]?.family ?? "control"}
              grid={props.grid}
              isActive={activeId === id}
              labelText={labels[id]?.label ?? id}
              outerRect={localOuterRect}
              rect={toLocalRect(props.panels[id], viewportRect)}
              scale={scale}
              snapSensitivity={props.snapSensitivity}
              label={id}
              onGestureBegin={props.onGestureBegin}
              onGestureCommit={(panelId, token, rect) =>
                props.onGestureCommit(panelId, token, fromLocalRect(rect, viewportRect))}
            />
          ))}
        </View>
        {isGridPhase ? (
          <View
            pointerEvents="none"
            style={{
              borderColor: calibration.overlay.outer,
              borderRadius: radii.small + gridStroke,
              borderWidth: gridStroke,
              inset: -gridStroke,
              position: "absolute",
            }}
            testID="advanced-grid-frame"
          />
        ) : null}
      </View>
    </View>
  );
}

function toLocalRect(rect: PanelRect, viewportRect: PanelRect): PanelRect {
  return { ...rect, x: rect.x - viewportRect.x, y: rect.y - viewportRect.y };
}

function fromLocalRect(rect: PanelRect, viewportRect: PanelRect): PanelRect {
  return { ...rect, x: rect.x + viewportRect.x, y: rect.y + viewportRect.y };
}
