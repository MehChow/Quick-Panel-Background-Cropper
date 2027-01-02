import {
  darkTheme,
  lightTheme,
  useAppTheme,
  useThemeTransitionProgress,
} from "@/theme";
import { Lucide, type LucideIconName } from "@react-native-vector-icons/lucide";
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

export interface ThemeOptionCardProps {
  icon: LucideIconName;
  label: string;
  onPress: () => void;
  selected: boolean;
  testID: string;
}

export function ThemeOptionCard({
  icon,
  label,
  onPress,
  selected,
  testID,
}: ThemeOptionCardProps) {
  const { colors, radii, typography } = useAppTheme();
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

  const cardStyle = useAnimatedStyle(() => {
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
    const inactiveBorder = interpolateColor(
      themeProgress.value,
      [0, 1],
      [lightTheme.colors.border, darkTheme.colors.border],
    );
    const activeBorder = interpolateColor(
      themeProgress.value,
      [0, 1],
      [lightTheme.colors.highlight, darkTheme.colors.highlight],
    );

    return {
      backgroundColor: interpolateColor(
        selectedProgress.value,
        [0, 1],
        [inactiveBg, activeBg],
      ),
      borderColor: interpolateColor(
        selectedProgress.value,
        [0, 1],
        [inactiveBorder, activeBorder],
      ),
      borderWidth: 1 + 0.4 * selectedProgress.value,
    };
  });

  const labelStyle = useAnimatedStyle(() => {
    const inactiveColor = interpolateColor(
      themeProgress.value,
      [0, 1],
      [lightTheme.colors.secondary, darkTheme.colors.secondary],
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
      style={{ flex: 1 }}
      testID={testID}
    >
      {({ pressed }) => (
        <Animated.View
          style={[
            {
              alignItems: "center",
              borderRadius: radii.action,
              gap: 8,
              justifyContent: "center",
              minHeight: 84,
              opacity: pressed ? 0.88 : 1,
              paddingHorizontal: 8,
              paddingVertical: 14,
            },
            cardStyle,
          ]}
        >
          <Lucide
            color={selected ? colors.highlight : colors.secondary}
            name={icon}
            size={22}
          />
          <Animated.Text
            allowFontScaling={false}
            numberOfLines={1}
            style={[
              {
                fontFamily: typography.fontFamily.sans,
                fontSize: 14,
                fontWeight: selected ? "600" : "500",
                lineHeight: 19,
                textAlign: "center",
              },
              labelStyle,
            ]}
          >
            {label}
          </Animated.Text>
        </Animated.View>
      )}
    </Pressable>
  );
}
