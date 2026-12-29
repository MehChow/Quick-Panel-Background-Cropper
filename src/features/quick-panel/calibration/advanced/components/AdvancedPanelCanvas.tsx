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

const alignInsetX = 16;
const alignInsetY = 8;
const gridStroke = 2;
const gridVerticalPadding = 8;

interface Props {
  grid: AdvancedSnapGrid;
  panelItems: EditablePanelItem[];
  outerRect: PanelRect;
  activePanelId?: PanelId | null;
  invalidPanelId?: PanelId | null;
  invalidReason?: "overlap" | "outOfBounds" | null;
  isGridPhase?: boolean;
  isReview?: boolean;
  visiblePanelIds?: PanelId[];
  phase?: AdvancedCalibrationPhase;
  panels: PanelRects;
  screenshot: PickedImage;
  snapSensitivity: SnapSensitivity;
  onGestureBegin: (panelId: PanelId, token: number) => void;
  onGestureCommit: (panelId: PanelId, token: number, rect: PanelRect) => void;
  onReviewPanelPress?: (panelId: PanelId) => void;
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
  const insetX = isGridPhase ? gridStroke : alignInsetX;
  const insetY = isGridPhase ? gridVerticalPadding + gridStroke : alignInsetY;
  const { height: canvasHeight, scale, width: canvasWidth } = fitCalibrationArea(
    viewportRect,
    Math.max(viewport.width - insetX * 2, 0),
    Math.max(viewport.height - insetY * 2, 0),
  );
  const localOuterRect = toLocalRect(props.outerRect, viewportRect);
  const itemsById = Object.fromEntries(props.panelItems.map((item) => [item.id, item]));

  return (
    <View
      className="flex-1 items-center justify-center"
      onLayout={(event) => setViewport({ height: event.nativeEvent.layout.height, width: event.nativeEvent.layout.width })}
      style={{ paddingVertical: isGridPhase ? gridVerticalPadding : alignInsetY }}
    >
      <View
        style={{ height: canvasHeight, width: canvasWidth }}
        testID={isGridPhase ? "advanced-grid-canvas" : isReview ? "advanced-review-canvas" : "advanced-align-canvas"}
      >
        <View
          style={{
            backgroundColor: "#000000",
            borderRadius: radii.small,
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
          <AdvancedSnapGridOverlay grid={props.grid} outerRect={localOuterRect} scale={scale} />
        </View>
        <View
          pointerEvents="none"
          style={{
            borderColor: calibration.overlay.outer,
            borderRadius: isGridPhase ? radii.small + gridStroke : radii.small,
            borderWidth: gridStroke,
            inset: isGridPhase ? -gridStroke : 0,
            position: "absolute",
          }}
          testID={isGridPhase ? "advanced-grid-frame" : "advanced-outer-frame"}
        />
        <View style={{ bottom: 0, left: 0, position: "absolute", right: 0, top: 0 }}>
          {visibleIds.map((id) => {
            const item = itemsById[id];
            const rect = props.panels[id];
            if (!rect) return null;
            const isInvalidPanel = props.invalidPanelId === id;
            return (
              <AdvancedPanelBox
                key={id}
                family={item?.family ?? "control"}
                grid={props.grid}
                iconName={item?.iconName}
                invalidReason={isInvalidPanel ? props.invalidReason : null}
                isActive={activeId === id}
                isReview={isReview}
                label={id}
                labelText={item?.label ?? id}
                outerRect={localOuterRect}
                rect={toLocalRect(rect, viewportRect)}
                scale={scale}
                snapSensitivity={props.snapSensitivity}
                onGestureBegin={props.onGestureBegin}
                onGestureCommit={(panelId, token, committedRect) =>
                  props.onGestureCommit(panelId, token, fromLocalRect(committedRect, viewportRect))}
                onPressInvalid={
                  isReview && isInvalidPanel && props.onReviewPanelPress
                    ? () => props.onReviewPanelPress?.(id)
                    : undefined
                }
              />
            );
          })}
        </View>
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
