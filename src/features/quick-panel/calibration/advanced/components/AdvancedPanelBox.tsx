import { AppText } from "@/components/ui";
import { darkTheme, useAppTheme } from "@/theme";
import { Lucide, type LucideIconName } from "@react-native-vector-icons/lucide";
import { useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View, type ViewStyle } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from "react-native-reanimated";
import type { SnapSensitivity } from "../../../model/snap-sensitivity";
import type { PanelFamily, PanelId, PanelRect } from "../../../model/types";
import type { AdvancedSnapGrid } from "../advanced-grid";
import { useAdvancedPanelMoveGesture } from "../hooks/useAdvancedPanelMoveGesture";
import { AdvancedPanelResizeHandle } from "./AdvancedPanelResizeHandle";

const handles = ["topLeft", "top", "topRight", "right", "bottom", "bottomLeft", "bottomRight", "left"] as const;
const fillCenter = { alignItems: "center", bottom: 0, justifyContent: "center", left: 0, position: "absolute", right: 0, top: 0 } as const;
const outerCornerToleranceDp = 1.5;

function boxGeometry(
  rect: PanelRect,
  outerRect: PanelRect,
  scale: number,
  outerCornerRadius: number,
) {
  "worklet";
  const width = rect.width * scale;
  const height = rect.height * scale;
  const cornerRadius = Math.max(0, Math.min(outerCornerRadius, width / 2, height / 2));
  const atLeft = Math.abs((rect.x - outerRect.x) * scale) <= outerCornerToleranceDp;
  const atTop = Math.abs((rect.y - outerRect.y) * scale) <= outerCornerToleranceDp;
  const atRight =
    Math.abs((rect.x + rect.width - (outerRect.x + outerRect.width)) * scale) <=
    outerCornerToleranceDp;
  const atBottom =
    Math.abs((rect.y + rect.height - (outerRect.y + outerRect.height)) * scale) <=
    outerCornerToleranceDp;

  return {
    borderBottomLeftRadius: atLeft && atBottom ? cornerRadius : 0,
    borderBottomRightRadius: atRight && atBottom ? cornerRadius : 0,
    borderTopLeftRadius: atLeft && atTop ? cornerRadius : 0,
    borderTopRightRadius: atRight && atTop ? cornerRadius : 0,
    height,
    left: rect.x * scale,
    top: rect.y * scale,
    width,
  };
}

interface Props {
  grid: AdvancedSnapGrid;
  family: PanelFamily;
  iconName?: LucideIconName;
  invalidReason?: "overlap" | "outOfBounds" | null;
  isActive: boolean;
  isReview?: boolean;
  label: PanelId;
  labelText: string;
  outerRect: PanelRect;
  rect: PanelRect;
  scale: number;
  snapSensitivity: SnapSensitivity;
  onGestureBegin: (panelId: PanelId, token: number) => void;
  onGestureCommit: (panelId: PanelId, token: number, rect: PanelRect) => void;
  onPressInvalid?: () => void;
}

export function AdvancedPanelBox(props: Props) {
  const { t } = useTranslation();
  const { calibration, radii } = useAppTheme();
  // Keep tokens monotonic when Back or Fix makes this panel active again.
  const gestureToken = useSharedValue(0);
  const isInvalid = Boolean(props.invalidReason);
  const isReviewInvalid = Boolean(props.isReview && isInvalid);
  const color = isInvalid
    ? calibration.overlay.overlap
    : props.isActive
      ? props.family === "button" ? calibration.overlay.button : calibration.overlay.control
      : calibration.overlay.completed;
  const compactCaption = props.rect.width * props.scale < 120;
  const showPill = props.isActive || isReviewInvalid;
  const captionLabel = props.isActive && props.invalidReason === "overlap"
    ? t("advancedCalibration.overlapPill")
    : props.isActive && props.invalidReason === "outOfBounds"
      ? t("advancedCalibration.outOfBoundsPill")
      : props.labelText;
  const captionIcon: LucideIconName = isInvalid ? "circle-alert" : (props.iconName ?? "layout-grid");

  const caption = (
    <View style={{
      alignItems: "center", backgroundColor: color, borderRadius: showPill ? radii.full : 6,
      flexDirection: "row", gap: showPill ? 3 : 0, height: 22, justifyContent: "center",
      maxWidth: "96%", paddingHorizontal: compactCaption ? 3 : showPill ? 8 : 7,
    }}>
      {showPill ? <Lucide accessible={false} color={darkTheme.colors.canvas} name={captionIcon} size={13} /> : null}
      <AppText
        adjustsFontSizeToFit minimumFontScale={0.75} numberOfLines={1} variant="micro"
        style={{
          color: darkTheme.colors.canvas, flexShrink: 1, fontSize: 12,
          fontWeight: showPill ? "700" : "600", lineHeight: showPill ? 14 : 16,
        }}
      >
        {captionLabel}
      </AppText>
    </View>
  );

  const style: ViewStyle = {
    backgroundColor: `${color}${props.isActive && !isInvalid ? "1A" : "26"}`,
    borderColor: color, borderStyle: isInvalid ? "dashed" : "solid",
    borderWidth: showPill ? 2.5 : 2, position: "absolute", zIndex: showPill ? 3 : 1,
  };

  if (props.isActive) {
    return (
      <ActivePanelBox
        panel={props}
        color={color}
        gestureToken={gestureToken}
        outerCornerRadius={radii.small}
        style={style}
      >
        {caption}
      </ActivePanelBox>
    );
  }

  return (
    <View
      style={[style, boxGeometry(props.rect, props.outerRect, props.scale, radii.small)]}
      testID={`panel-box-${props.label}`}
    >
      {isReviewInvalid && props.onPressInvalid ? (
        <Pressable
          accessibilityLabel={t("advancedCalibration.fixPanel", { panel: props.labelText })}
          accessibilityRole="button" onPress={props.onPressInvalid} style={fillCenter}
          testID={`review-fix-panel-${props.label}`}
        >
          {caption}
        </Pressable>
      ) : (
        <View pointerEvents="none" style={fillCenter}>{caption}</View>
      )}
    </View>
  );
}

interface ActiveProps {
  panel: Props;
  children: ReactNode;
  color: string;
  gestureToken: SharedValue<number>;
  outerCornerRadius: number;
  style: ViewStyle;
}

function ActivePanelBox({
  panel,
  children,
  color,
  gestureToken,
  outerCornerRadius,
  style,
}: ActiveProps) {
  const draftRect = useSharedValue(panel.rect);
  const gesture = useAdvancedPanelMoveGesture({ ...panel, draftRect, gestureToken });
  const animatedStyle = useAnimatedStyle(() =>
    boxGeometry(draftRect.get(), panel.outerRect, panel.scale, outerCornerRadius),
  );

  useEffect(() => {
    draftRect.set(panel.rect);
  }, [draftRect, panel.rect]);

  return (
    <Animated.View style={[style, animatedStyle]} testID={`panel-box-${panel.label}`}>
      <GestureDetector gesture={gesture}>
        <View collapsable={false} style={fillCenter}>{children}</View>
      </GestureDetector>
      {handles.map((position) => (
        <AdvancedPanelResizeHandle
          {...panel} color={color} draftRect={draftRect} gestureToken={gestureToken} key={position} position={position}
        />
      ))}
    </Animated.View>
  );
}
