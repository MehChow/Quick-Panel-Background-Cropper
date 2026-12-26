import { IconAction } from "@/components/ui";
import { useAppTheme } from "@/theme";
import * as Haptics from "expo-haptics";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AccessibilityInfo, findNodeHandle, useWindowDimensions, type ViewInstance } from "react-native";
import { Easing, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useReducedMotionEnabled } from "../../../shared/useReducedMotionEnabled";
import type { PanelRect, PickedImage } from "../../../model/types";
import { resetCalibrationAreaPreviewAnimation } from "../calibration-area-preview-animation";
import {
  previewStroke,
  fitCalibrationArea,
} from "../calibration-area-geometry";
import { CalibrationAreaPreviewOverlay } from "./CalibrationAreaPreviewOverlay";

interface Props {
  children: (previewTrigger: ReactNode) => ReactNode;
  outerRect: PanelRect;
  screenshot: PickedImage;
}

export function CalibrationAreaPreview({ children, outerRect, screenshot }: Props) {
  const triggerRef = useRef<ViewInstance>(null);
  const cardRef = useRef<ViewInstance>(null);
  const isPreviewOpenRef = useRef(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isOverlayMounted, setIsOverlayMounted] = useState(false);
  const { width, height } = useWindowDimensions();
  const { spacing } = useAppTheme();
  const { t } = useTranslation();
  const progress = useSharedValue(0);
  const originX = useSharedValue(0);
  const originY = useSharedValue(0);
  const isReducedMotionEnabled = useReducedMotionEnabled();

  const finishClose = () => {
    setIsOverlayMounted(false);
    const node = findNodeHandle(triggerRef.current);
    if (node) AccessibilityInfo.setAccessibilityFocus(node);
  };
  const closePreview = () => {
    if (!isPreviewOpenRef.current) return;
    isPreviewOpenRef.current = false;
    setIsPreviewOpen(false);
    progress.value = withTiming(
      0,
      { duration: isReducedMotionEnabled ? 120 : 140 },
      (finished) => {
        if (finished) scheduleOnRN(finishClose);
      },
    );
  };
  const openPreview = () => {
    if (isPreviewOpenRef.current) return;
    isPreviewOpenRef.current = true;
    resetCalibrationAreaPreviewAnimation(progress, originX, originY);
    setIsPreviewOpen(true);
    setIsOverlayMounted(true);
    void Haptics.selectionAsync().catch(() => undefined);
  };
  useEffect(() => {
    if (!isOverlayMounted || !isPreviewOpen) return;
    const frame = requestAnimationFrame(() => {
      triggerRef.current?.measureInWindow((x, y, width, height) => {
        cardRef.current?.measureInWindow((cardX, cardY, cardWidth, cardHeight) => {
          if (!isPreviewOpenRef.current) return;
          originX.value = x + width / 2 - cardX - cardWidth / 2;
          originY.value = y + height / 2 - cardY - cardHeight / 2;
          progress.value = withTiming(1, {
            duration: isReducedMotionEnabled ? 120 : 200,
            easing: Easing.out(Easing.cubic),
          });
        });
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [isOverlayMounted, isPreviewOpen, isReducedMotionEnabled, originX, originY, progress]);
  const previewSize = fitCalibrationArea(
    outerRect,
    width - 2 * (spacing.page + previewStroke),
    Math.min(504, height * 0.8) - 2 * previewStroke,
  );
  const trigger = (
    <IconAction
      ref={triggerRef}
      accessibilityLabel={t("setup.peek")}
      label={t("setup.peek")}
      compactLabel
      icon="eye"
      iconSize={16}
      surface="elevated"
      tone="highlight"
      onPress={openPreview}
    />
  );

  return (
    <>
      {children(trigger)}
      {isOverlayMounted ? (
        <CalibrationAreaPreviewOverlay
          cardRef={cardRef}
          crop={outerRect}
          isReducedMotionEnabled={isReducedMotionEnabled}
          originX={originX}
          originY={originY}
          previewSize={previewSize}
          progress={progress}
          screenshot={screenshot}
          onDismiss={closePreview}
        />
      ) : null}
    </>
  );
}
