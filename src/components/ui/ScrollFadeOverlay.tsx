import { LinearGradient } from "expo-linear-gradient";
import { useRef } from "react";
import type {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

export const SCROLL_FADE_RANGE = 32;

export function computeScrollFadeOpacity(
  contentHeight: number,
  layoutHeight: number,
  offsetY: number,
): number {
  const remaining = contentHeight - layoutHeight - offsetY;
  if (remaining <= 2) {
    return 0;
  }
  return Math.min(1, remaining / SCROLL_FADE_RANGE);
}

export function useScrollFade(
  initialOpacity: number,
  reducedMotion: boolean,
  initialLayoutHeight = 0,
) {
  const opacity = useSharedValue(initialOpacity);
  const metricsRef = useRef({
    contentHeight: 0,
    layoutHeight: initialLayoutHeight,
    offsetY: 0,
  });

  const sync = (animate: boolean) => {
    const { contentHeight, layoutHeight, offsetY } = metricsRef.current;
    if (contentHeight <= 0 || layoutHeight <= 0) {
      return;
    }
    const next = computeScrollFadeOpacity(contentHeight, layoutHeight, offsetY);
    opacity.value =
      animate && reducedMotion ? withTiming(next, { duration: 150 }) : next;
  };

  return {
    opacity,
    onLayout: (event: LayoutChangeEvent) => {
      metricsRef.current.layoutHeight = event.nativeEvent.layout.height;
      sync(false);
    },
    onContentSizeChange: (_width: number, height: number) => {
      metricsRef.current.contentHeight = height;
      sync(false);
    },
    onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      metricsRef.current = {
        contentHeight: contentSize.height,
        layoutHeight: layoutMeasurement.height,
        offsetY: contentOffset.y,
      };
      sync(true);
    },
  };
}

export interface ScrollFadeOverlayProps {
  color: string;
  height: number;
  opacity: SharedValue<number>;
  testID?: string;
}

export function ScrollFadeOverlay({
  color,
  height,
  opacity,
  testID,
}: ScrollFadeOverlayProps) {
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[{ bottom: 0, height, left: 0, position: "absolute", right: 0 }, animatedStyle]}
      testID={testID}
    >
      <LinearGradient
        colors={[`${color}00`, `${color}B8`, color]}
        locations={[0, 0.6, 1]}
        style={{ flex: 1 }}
      />
    </Animated.View>
  );
}
