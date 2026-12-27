import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { type LayoutChangeEvent, View } from "react-native";
import {
  getButtonIdentifierLayout,
  getEffectiveButtonIdentifierArrangement,
  type ButtonIdentifierBounds,
  type ButtonIdentifierPositions,
} from "../../model/button-identifier-layout";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonIdentifierDefinition } from "../../model/types";
import type { ButtonIdentifierBackgroundTheme } from "../../model/button-identifier-color";
import { ButtonIdentifierVisuals } from "./ButtonIdentifierVisuals";
import { AnimatedButtonIdentifierFrame } from "./AnimatedButtonIdentifierFrame";
import { AnimatedButtonIdentifierVisuals } from "./AnimatedButtonIdentifierVisuals";
import type { AnimatedButtonIdentifierAppearance } from "./button-identifier-animated-appearance";
import {
  resolveHorizontalMeasurement,
  type HorizontalMeasurement,
} from "./button-identifier-content";
import { ButtonIdentifierPositionedContent } from "./ButtonIdentifierPositionedContent";

interface ButtonIdentifierOverlayProps {
  animatedAppearance?: AnimatedButtonIdentifierAppearance;
  backgroundTheme?: ButtonIdentifierBackgroundTheme;
  bounds: ButtonIdentifierBounds;
  color?: string;
  contentMode?: ButtonIdentifierContentMode;
  identifier: ButtonIdentifierDefinition;
  label: string;
  onPositionReady?: () => void;
  opacity: number;
  positions: ButtonIdentifierPositions;
  referenceCellSize: number;
}

export function ButtonIdentifierOverlay({
  animatedAppearance,
  backgroundTheme = "dark",
  bounds,
  color = "#FFFFFF",
  contentMode = "both",
  identifier,
  label,
  onPositionReady,
  opacity,
  positions,
  referenceCellSize,
}: ButtonIdentifierOverlayProps) {
  const layout = getButtonIdentifierLayout(bounds, identifier, referenceCellSize);
  const effectiveArrangement = getEffectiveButtonIdentifierArrangement(
    layout.kind,
    contentMode,
    positions.arrangement,
  );
  const measurementKey = [
    bounds.width, bounds.height, layout.fontSize, layout.gap, layout.iconBackgroundSize,
    layout.inset, layout.apartMinPadding, layout.apartMaxLabelWidth, layout.maxLabelWidth,
    label, contentMode, effectiveArrangement,
  ].join(":");
  const latestMeasurementKeyRef = useRef(measurementKey);
  const [measurement, setMeasurement] = useState<HorizontalMeasurement | null>(null);

  useLayoutEffect(() => {
    latestMeasurementKeyRef.current = measurementKey;
  }, [measurementKey]);

  const activeMeasurement = measurement?.key === measurementKey ? measurement : null;
  const measuredWidth = activeMeasurement?.width ?? null;
  const apartFontScale = activeMeasurement?.fontScale ?? 1;

  useEffect(() => {
    if (contentMode !== "none" && layout.kind === "horizontal" && measuredWidth !== null) {
      onPositionReady?.();
    }
  }, [
    contentMode, effectiveArrangement, layout.kind, measuredWidth,
    onPositionReady, positions.horizontal, positions.horizontalPadding,
  ]);

  if (contentMode === "none") {
    return null;
  }

  const handleHorizontalLayout = (event: LayoutChangeEvent) => {
    if (latestMeasurementKeyRef.current !== measurementKey) return;
    const width = event.nativeEvent.layout.width;
    if (!Number.isFinite(width) || width <= 0) return;
    setMeasurement((current) =>
      resolveHorizontalMeasurement(current, measurementKey, width, effectiveArrangement, layout),
    );
  };
  const sharedVisualProps = { contentMode, identifier, label, layout };
  const isApart = effectiveArrangement === "apart";
  const renderVisuals = (part: "all" | "icon" | "label", apart = false) =>
    animatedAppearance ? (
      <AnimatedButtonIdentifierVisuals
        {...sharedVisualProps}
        apart={apart}
        appearance={animatedAppearance}
        constrainLabelWidth={!apart || measuredWidth !== null}
        fontScale={apart ? apartFontScale : 1}
        part={part}
      />
    ) : (
      <ButtonIdentifierVisuals
        {...sharedVisualProps}
        apart={apart}
        backgroundTheme={backgroundTheme}
        color={color}
        constrainLabelWidth={!apart || measuredWidth !== null}
        fontScale={apart ? apartFontScale : 1}
        part={part}
      />
    );
  const content = (
    <ButtonIdentifierPositionedContent
      apartIcon={isApart ? renderVisuals("icon", true) : undefined}
      apartLabel={isApart ? renderVisuals("label", true) : undefined}
      bounds={bounds}
      effectiveArrangement={effectiveArrangement}
      layout={layout}
      measuredWidth={measuredWidth}
      measurementKey={measurementKey}
      onHorizontalLayout={handleHorizontalLayout}
      positions={positions}
    >
      {isApart ? null : renderVisuals("all")}
    </ButtonIdentifierPositionedContent>
  );
  const baseStyle = {
    height: bounds.height,
    left: bounds.x,
    position: "absolute" as const,
    top: bounds.y,
    width: bounds.width,
  };
  const hidden = layout.kind === "horizontal" && measuredWidth === null;
  return animatedAppearance ? (
    <AnimatedButtonIdentifierFrame baseStyle={baseStyle} hidden={hidden} opacity={animatedAppearance.opacity}>
      {content}
    </AnimatedButtonIdentifierFrame>
  ) : (
    <View pointerEvents="none" testID="button-identifier-overlay" style={[baseStyle, { opacity: hidden ? 0 : opacity }]}>
      {content}
    </View>
  );
}
