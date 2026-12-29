import type { ReactNode } from "react";
import { type LayoutChangeEvent, View } from "react-native";
import {
  defaultHorizontalIdentifierPadding,
  getApartSidePadding,
  getConstrainedAxisOffset,
  type ButtonIdentifierArrangement,
  type ButtonIdentifierBounds,
  type ButtonIdentifierLayout,
  type ButtonIdentifierPositions,
} from "../../model/button-identifier-layout";
import { buttonIdentifierStyles as styles } from "./button-identifier-content";

interface ButtonIdentifierPositionedContentProps {
  apartIcon?: ReactNode;
  apartLabel?: ReactNode;
  bounds: ButtonIdentifierBounds;
  children: ReactNode;
  effectiveArrangement?: ButtonIdentifierArrangement;
  layout: ButtonIdentifierLayout;
  measuredWidth: number | null;
  measurementKey?: string;
  onHorizontalLayout: (event: LayoutChangeEvent) => void;
  positions: ButtonIdentifierPositions;
}

export function ButtonIdentifierPositionedContent({
  apartIcon,
  apartLabel,
  bounds,
  children,
  effectiveArrangement = "together",
  layout,
  measuredWidth,
  measurementKey,
  onHorizontalLayout,
  positions,
}: ButtonIdentifierPositionedContentProps) {
  if (layout.kind === "horizontal" && effectiveArrangement === "apart") {
    const padding = getApartSidePadding({
      axisLength: bounds.width,
      gap: layout.gap,
      iconBackgroundSize: layout.iconBackgroundSize,
      labelWidth: measuredWidth ?? layout.apartMaxLabelWidth,
      maxPadding: layout.apartMaxPadding,
      minPadding: layout.apartMinPadding,
      paddingFraction:
        positions.horizontalPadding ?? defaultHorizontalIdentifierPadding / 100,
    });
    return (
      <>
        <View
          testID="button-identifier-apart-icon"
          style={[
            styles.apartIcon,
            {
              left: 0,
              transform: [{ translateX: padding }],
            },
          ]}
        >
          {apartIcon}
        </View>
        <View
          key={measurementKey}
          onLayout={onHorizontalLayout}
          testID="button-identifier-movable-content"
          style={[
            styles.apartLabel,
            {
              maxWidth: measuredWidth !== null ? layout.apartMaxLabelWidth : undefined,
              right: 0,
              // Keep label measurement constraints fixed while symmetric padding changes.
              transform: [{ translateX: -padding }],
            },
          ]}
        >
          {apartLabel}
        </View>
      </>
    );
  }
  if (layout.kind === "horizontal") {
    const maxWidth = Math.max(0, bounds.width - layout.inset * 2);
    const left = getConstrainedAxisOffset({
      axisLength: bounds.width,
      contentLength: measuredWidth ?? maxWidth,
      inset: layout.inset,
      position: positions.horizontal,
    });
    return (
      <View
        key={measurementKey}
        onLayout={onHorizontalLayout}
        testID="button-identifier-movable-content"
        style={[
          styles.horizontal,
          {
            gap: layout.gap,
            left: layout.inset,
            maxWidth,
            // Moving the row must not change its text measurement constraints.
            transform: [{ translateX: left - layout.inset }],
          },
        ]}
      >
        {children}
      </View>
    );
  }
  if (layout.kind === "vertical") {
    const top = getConstrainedAxisOffset({
      axisLength: bounds.height,
      contentLength: layout.iconBackgroundSize,
      inset: layout.inset,
      position: positions.vertical,
    });
    return (
      <View
        testID="button-identifier-movable-content"
        style={[
          styles.vertical,
          {
            height: layout.iconBackgroundSize,
            top,
            width: bounds.width,
          },
        ]}
      >
        {children}
      </View>
    );
  }
  const contentStyle = layout.kind === "single" ? styles.center : [
    styles.corner,
    {
      paddingHorizontal: layout.cornerPadding,
      paddingVertical: layout.cornerPadding,
    },
  ];
  return (
    <View testID="button-identifier-content" style={[styles.content, contentStyle]}>
      {children}
    </View>
  );
}
