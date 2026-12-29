import { AppText } from "@/components/ui";
import { darkTheme, useAppTheme } from "@/theme";
import { Lucide, type LucideIconName } from "@react-native-vector-icons/lucide";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import type { SnapSensitivity } from "../../../model/snap-sensitivity";
import type { PanelFamily, PanelId, PanelRect } from "../../../model/types";
import type { AdvancedSnapGrid } from "../advanced-grid";
import { useAdvancedPanelMoveGesture } from "../hooks/useAdvancedPanelMoveGesture";
import { AdvancedPanelResizeHandle } from "./AdvancedPanelResizeHandle";

const handles = ["topLeft", "top", "topRight", "right", "bottom", "bottomLeft", "bottomRight", "left"] as const;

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
  const draftRect = useSharedValue(props.rect);
  const gestureToken = useSharedValue(0);
  const gesture = useAdvancedPanelMoveGesture({ ...props, draftRect, gestureToken });
  const animatedStyle = useAnimatedStyle(() => {
    const rect = draftRect.get();
    return {
      height: rect.height * props.scale,
      left: rect.x * props.scale,
      top: rect.y * props.scale,
      width: rect.width * props.scale,
    };
  });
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

  useEffect(() => {
    draftRect.set(props.rect);
  }, [draftRect, props.rect]);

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

  const fillCenter = { alignItems: "center", bottom: 0, justifyContent: "center", left: 0, position: "absolute", right: 0, top: 0 } as const;

  return (
    <Animated.View
      style={[
        {
          backgroundColor: `${color}${props.isActive && !isInvalid ? "1A" : "26"}`,
          borderColor: color, borderStyle: isInvalid ? "dashed" : "solid",
          borderWidth: showPill ? 2.5 : 2, position: "absolute", zIndex: showPill ? 3 : 1,
        },
        animatedStyle,
      ]}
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
        <GestureDetector gesture={gesture}>
          <View collapsable={false} pointerEvents={props.isActive ? "auto" : "none"} style={fillCenter}>{caption}</View>
        </GestureDetector>
      )}
      {props.isActive
        ? handles.map((position) => (
            <AdvancedPanelResizeHandle
              {...props} color={color} draftRect={draftRect} gestureToken={gestureToken} key={position} position={position}
            />
          ))
        : null}
    </Animated.View>
  );
}
