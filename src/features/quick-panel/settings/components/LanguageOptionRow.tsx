import {
  darkTheme,
  lightTheme,
  useAppTheme,
  useThemeTransitionProgress,
} from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useEffect, useRef } from "react";
import { Pressable } from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

const SELECTION_DURATION_MS = 180;
const SELECTION_EASING = Easing.bezier(0.23, 1, 0.32, 1);

export interface LanguageOptionRowProps {
  label: string;
  onPress: () => void;
  selected: boolean;
  testID: string;
}

export function LanguageOptionRow({
  label,
  onPress,
  selected,
  testID,
}: LanguageOptionRowProps) {
  const { colors, typography } = useAppTheme();
  const themeProgress = useThemeTransitionProgress();
  const reducedMotion = useReducedMotion();
  const selectedProgress = useSharedValue(selected ? 1 : 0);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    const target = selected ? 1 : 0;
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      selectedProgress.value = target;
      return;
    }

    if (reducedMotion) {
      selectedProgress.value = target;
      return;
    }

    selectedProgress.value = withTiming(target, {
      duration: SELECTION_DURATION_MS,
      easing: SELECTION_EASING,
    });
  }, [reducedMotion, selected, selectedProgress]);

  const rowStyle = useAnimatedStyle(() => {
    const inactiveBg = interpolateColor(
      themeProgress.value,
      [0, 1],
      [lightTheme.colors.surfaceElevated, darkTheme.colors.surfaceElevated],
    );
    const activeBg = interpolateColor(
      themeProgress.value,
      [0, 1],
      [lightTheme.colors.surfaceActive, darkTheme.colors.surfaceActive],
    );

    return {
      backgroundColor: interpolateColor(
        selectedProgress.value,
        [0, 1],
        [inactiveBg, activeBg],
      ),
    };
  });

  const labelStyle = useAnimatedStyle(() => {
    const inactiveColor = interpolateColor(
      themeProgress.value,
      [0, 1],
      [lightTheme.colors.ink, darkTheme.colors.ink],
    );
    const activeColor = interpolateColor(
      themeProgress.value,
      [0, 1],
      [lightTheme.colors.highlight, darkTheme.colors.highlight],
    );

    return {
      color: interpolateColor(
        selectedProgress.value,
        [0, 1],
        [inactiveColor, activeColor],
      ),
    };
  });

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      testID={testID}
    >
      {({ pressed }) => (
        <Animated.View
          style={[
            {
              alignItems: "center",
              flexDirection: "row",
              gap: 12,
              justifyContent: "space-between",
              minHeight: 54,
              opacity: pressed ? 0.88 : 1,
              paddingHorizontal: 16,
              paddingVertical: 12,
            },
            rowStyle,
          ]}
        >
          <Animated.Text
            allowFontScaling={false}
            style={[
              {
                flex: 1,
                fontFamily: typography.fontFamily.sans,
                fontSize: typography.bodyStrong.fontSize,
                fontWeight: selected ? "600" : "500",
                lineHeight: typography.bodyStrong.lineHeight,
              },
              labelStyle,
            ]}
          >
            {label}
          </Animated.Text>
          {selected ? (
            <Lucide
              color={colors.highlight}
              name="check"
              size={18}
              testID={`${testID}-check`}
            />
          ) : null}
        </Animated.View>
      )}
    </Pressable>
  );
}
