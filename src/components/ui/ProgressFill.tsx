import { useAppTheme } from "@/theme";
import { useEffect, useRef } from "react";
import Animated, {
  Easing, useAnimatedStyle, useSharedValue, withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

interface ProgressFillProps {
  fraction: number;
  onFilled?: () => void;
  reducedMotion: boolean;
  rounded?: boolean;
  testID?: string;
}

export function ProgressFill({ fraction, onFilled, reducedMotion, rounded, testID }: ProgressFillProps) {
  const { colors, radii } = useAppTheme();
  const previous = useRef<number | null>(null);
  const fill = useSharedValue(fraction);
  const style = useAnimatedStyle(() => ({ width: `${fill.get() * 100}%` as const }));

  useEffect(() => {
    const initial = previous.current === null;
    if (previous.current === fraction && !reducedMotion) return;
    previous.current = fraction;
    if (initial || reducedMotion) {
      fill.set(fraction);
      if (fraction === 1) onFilled?.();
      return;
    }
    fill.set(withTiming(fraction, {
      duration: 250,
      easing: Easing.out(Easing.quad),
    }, (finished) => {
      if (finished && fraction === 1 && onFilled) scheduleOnRN(onFilled);
    }));
  }, [fill, fraction, onFilled, reducedMotion]);

  return (
    <Animated.View
      testID={testID}
      style={[{ backgroundColor: colors.highlight, borderRadius: rounded ? radii.full : 0, height: "100%" }, style]}
    />
  );
}
