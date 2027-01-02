import { AppText } from "@/components/ui";
import { useReducedMotionEnabled } from "@/features/quick-panel/shared/useReducedMotionEnabled";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { type LayoutChangeEvent, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

interface PlayUpdateProgressBlockProps {
  installing?: boolean;
  progress: number | null;
}

export function PlayUpdateProgressBlock({
  installing = false,
  progress,
}: PlayUpdateProgressBlockProps) {
  const { t } = useTranslation();
  const { colors, radii } = useAppTheme();
  const isReducedMotion = useReducedMotionEnabled();
  const [trackWidth, setTrackWidth] = useState(0);
  const spin = useSharedValue(0);
  const sweep = useSharedValue(0);

  const clamped = progress === null ? null : Math.max(0, Math.min(100, Math.round(progress)));
  const isIndeterminate = installing || clamped === null;

  useEffect(() => {
    if (isReducedMotion) {
      cancelAnimation(spin);
      cancelAnimation(sweep);
      spin.value = 0;
      sweep.value = 0.5;
      return;
    }
    spin.value = 0;
    spin.value = withRepeat(withTiming(360, { duration: 1100, easing: Easing.linear }), -1, false);
    if (isIndeterminate) {
      sweep.value = 0;
      sweep.value = withRepeat(withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }), -1, true);
    } else {
      cancelAnimation(sweep);
      sweep.value = 0;
    }
    return () => {
      cancelAnimation(spin);
      cancelAnimation(sweep);
    };
  }, [isIndeterminate, isReducedMotion, spin, sweep]);

  const spinnerStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }] }));
  const pillWidth = Math.max(48, Math.round(trackWidth * 0.38));
  const indeterminateStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sweep.value * Math.max(0, trackWidth - pillWidth) }],
  }));

  const statusLabel = installing
    ? t("playUpdate.installing")
    : clamped !== null
      ? t("playUpdate.downloadProgressLabel")
      : t("playUpdate.downloading");
  const accessibilityLabel = installing
    ? t("playUpdate.installing")
    : clamped !== null
      ? t("playUpdate.progress", { progress: clamped })
      : t("playUpdate.downloading");

  const handleTrackLayout = (event: LayoutChangeEvent) => {
    setTrackWidth(event.nativeEvent.layout.width);
  };

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityLiveRegion="polite"
      accessibilityRole="progressbar"
      accessibilityValue={!isIndeterminate && clamped !== null ? { max: 100, min: 0, now: clamped } : undefined}
      style={{
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.border,
        borderRadius: radii.action,
        borderWidth: 1,
        gap: 10,
        padding: 16,
        width: "100%",
      }}
      testID="play-update-progress-block"
    >
      <View style={{ alignItems: "center", flexDirection: "row", gap: 8, justifyContent: "space-between" }}>
        <View style={{ alignItems: "center", flex: 1, flexDirection: "row", gap: 6 }}>
          <Animated.View style={spinnerStyle}>
            <Lucide color={colors.highlight} name="loader-circle" size={14} />
          </Animated.View>
          <AppText style={{ flexShrink: 1 }} testID="play-update-progress-label" tone="secondary" variant="caption">
            {statusLabel}
          </AppText>
        </View>
        {!isIndeterminate && clamped !== null ? (
          <AppText style={{ fontWeight: "600" }} tabularNums testID="play-update-progress-percent" tone="highlight" variant="caption">
            {`${clamped}%`}
          </AppText>
        ) : null}
      </View>

      <View
        onLayout={handleTrackLayout}
        style={{
          backgroundColor: colors.surfaceActive,
          borderColor: colors.borderStrong,
          borderRadius: radii.full,
          borderWidth: 1,
          height: 6,
          overflow: "hidden",
          width: "100%",
        }}
        testID="play-update-progress-track"
      >
        {!isIndeterminate && clamped !== null ? (
          <View
            style={{ backgroundColor: colors.highlight, borderRadius: radii.full, height: "100%", width: `${clamped}%` }}
            testID="play-update-progress-fill"
          />
        ) : (
          <Animated.View
            style={[
              { backgroundColor: colors.highlight, borderRadius: radii.full, height: "100%", width: trackWidth > 0 ? pillWidth : "38%" },
              indeterminateStyle,
            ]}
            testID="play-update-progress-indeterminate"
          />
        )}
      </View>
    </View>
  );
}
