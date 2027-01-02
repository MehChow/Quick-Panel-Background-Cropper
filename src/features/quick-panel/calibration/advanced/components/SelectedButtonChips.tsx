import {
  AppText,
  SCROLL_FADE_RANGE,
  ScrollFadeOverlay,
  useScrollFade,
} from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { LinearGradient } from "expo-linear-gradient";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  ScrollView,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import {
  getButtonDisplayLabel,
  type ButtonLabelTranslator,
} from "../../../model/button-labels";
import type { ButtonCalibrationItem } from "../../../model/types";
import { useReducedMotionEnabled } from "../../../shared/useReducedMotionEnabled";
import { SelectedButtonChip } from "./SelectedButtonChip";

const CHIP_ROW_HEIGHT = 32;
const CHIP_ROW_GAP = 8;
const CHIP_TRAY_PADDING = 10;
// Fits 2 full rows cleanly (92 dp) and peeks half of row 3 (16 dp) when 3+ rows exist.
const CHIP_TRAY_MAX_HEIGHT =
  CHIP_TRAY_PADDING +
  CHIP_ROW_HEIGHT * 2 +
  CHIP_ROW_GAP * 2 +
  CHIP_ROW_HEIGHT / 2;
const OVERFLOW_EPSILON = 2;

interface Props {
  buttons: ButtonCalibrationItem[];
  keyboardVisible: boolean;
  removeLabel: string;
  selectedCountLabel: string;
  translateLabel: ButtonLabelTranslator;
  onRemove: (label: string) => void;
}

export function SelectedButtonChips({
  buttons,
  keyboardVisible,
  removeLabel,
  selectedCountLabel,
  translateLabel,
  onRemove,
}: Props) {
  const { colors, radii, spacing } = useAppTheme();
  const isReducedMotion = useReducedMotionEnabled();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollFade = useScrollFade(0, isReducedMotion);
  const topFadeOpacity = useSharedValue(0);
  const metricsRef = useRef({ contentHeight: 0, layoutHeight: 0, offsetY: 0 });
  const previousCountRef = useRef(buttons.length);
  const pendingScrollToEndRef = useRef(false);
  const [isOverflowing, setIsOverflowing] = useState(false);

  const syncMetrics = (animate: boolean) => {
    const { contentHeight, layoutHeight } = metricsRef.current;
    if (contentHeight <= 0 || layoutHeight <= 0) {
      return;
    }
    const maxOffset = Math.max(0, contentHeight - layoutHeight);
    const overflowing = !keyboardVisible && maxOffset > OVERFLOW_EPSILON;
    setIsOverflowing((current) => (current === overflowing ? current : overflowing));
    const effectiveOffset = overflowing
      ? Math.min(metricsRef.current.offsetY, maxOffset)
      : 0;
    const nextTopOpacity =
      !overflowing || effectiveOffset <= OVERFLOW_EPSILON
        ? 0
        : Math.min(1, effectiveOffset / SCROLL_FADE_RANGE);
    topFadeOpacity.value =
      animate && isReducedMotion
        ? withTiming(nextTopOpacity, { duration: 150 })
        : nextTopOpacity;
  };

  useEffect(() => {
    if (buttons.length > previousCountRef.current && !keyboardVisible) {
      pendingScrollToEndRef.current = true;
      if (metricsRef.current.contentHeight > CHIP_TRAY_MAX_HEIGHT + OVERFLOW_EPSILON) {
        scrollRef.current?.scrollToEnd({ animated: !isReducedMotion });
      }
    }
    previousCountRef.current = buttons.length;
  }, [buttons.length, isReducedMotion, keyboardVisible]);

  useEffect(() => {
    if (keyboardVisible) {
      pendingScrollToEndRef.current = false;
      topFadeOpacity.value = 0;
    }
  }, [keyboardVisible, topFadeOpacity]);

  const handleLayout = (event: LayoutChangeEvent) => {
    metricsRef.current.layoutHeight = event.nativeEvent.layout.height;
    scrollFade.onLayout(event);
    syncMetrics(false);
  };

  const handleContentSizeChange = (width: number, height: number) => {
    metricsRef.current.contentHeight = height;
    scrollFade.onContentSizeChange(width, height);
    syncMetrics(false);
    if (
      pendingScrollToEndRef.current &&
      !keyboardVisible &&
      height > CHIP_TRAY_MAX_HEIGHT + OVERFLOW_EPSILON
    ) {
      pendingScrollToEndRef.current = false;
      scrollRef.current?.scrollToEnd({ animated: !isReducedMotion });
    } else if (pendingScrollToEndRef.current) {
      pendingScrollToEndRef.current = false;
    }
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    metricsRef.current = {
      contentHeight: contentSize.height,
      layoutHeight: layoutMeasurement.height,
      offsetY: contentOffset.y,
    };
    scrollFade.onScroll(event);
    syncMetrics(true);
  };

  const topFadeStyle = useAnimatedStyle(() => ({
    opacity: topFadeOpacity.value,
  }));

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderRadius: radii.action,
        borderWidth: 1,
        flexGrow: 0,
        flexShrink: 0,
        overflow: "hidden",
        width: "100%",
      }}
      testID="selected-buttons-tray"
    >
      {!keyboardVisible && isOverflowing ? (
        <View
          style={{
            alignItems: "center",
            borderBottomColor: colors.border,
            borderBottomWidth: 1,
            flexDirection: "row",
            justifyContent: "space-between",
            paddingHorizontal: spacing.compact,
            paddingVertical: 6,
          }}
          testID="selected-buttons-overflow-header"
        >
          <AppText style={{ letterSpacing: 0.3 }} tone="muted" variant="micro">
            {selectedCountLabel}
          </AppText>
          <Lucide
            accessible={false}
            color={colors.muted}
            name="chevrons-up-down"
            size={14}
          />
        </View>
      ) : null}
      <View style={{ position: "relative", width: "100%" }}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={{
            columnGap: spacing.sm,
            flexDirection: "row",
            flexWrap: "wrap",
            paddingHorizontal: CHIP_TRAY_PADDING,
            paddingVertical: CHIP_TRAY_PADDING,
            rowGap: CHIP_ROW_GAP,
          }}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
          onContentSizeChange={handleContentSizeChange}
          onLayout={handleLayout}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          style={{
            flexGrow: 0,
            flexShrink: 0,
            maxHeight: keyboardVisible ? undefined : CHIP_TRAY_MAX_HEIGHT,
          }}
          testID="selected-buttons-wrap"
        >
          {buttons.map((button) => (
            <SelectedButtonChip
              key={button.id}
              button={button}
              displayLabel={getButtonDisplayLabel(button.label, translateLabel)}
              onRemove={() => onRemove(button.label)}
              removeLabel={removeLabel}
            />
          ))}
        </ScrollView>
        {!keyboardVisible ? (
          <>
            <Animated.View
              pointerEvents="none"
              style={[
                { height: 18, left: 0, position: "absolute", right: 0, top: 0 },
                topFadeStyle,
              ]}
              testID="selected-buttons-top-fade"
            >
              <LinearGradient
                colors={[colors.surface, `${colors.surface}B8`, `${colors.surface}00`]}
                locations={[0, 0.4, 1]}
                style={{ flex: 1 }}
              />
            </Animated.View>
            <ScrollFadeOverlay
              color={colors.surface}
              height={28}
              opacity={scrollFade.opacity}
              testID="selected-buttons-scroll-fade"
            />
          </>
        ) : null}
      </View>
    </View>
  );
}
