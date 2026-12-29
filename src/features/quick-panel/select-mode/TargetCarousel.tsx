import { useAppTheme } from "@/theme";
import { useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Defs, Ellipse, RadialGradient, Stop } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import type { AdvancedTarget } from "../model/types";
import { QuickPanelCard } from "./QuickPanelCard";
import { adjacentTarget } from "./targets";

interface TargetCarouselProps {
  target: AdvancedTarget;
  move: (direction: number) => void;
}

export function TargetCarousel({ target, move }: TargetCarouselProps) {
  const { width, height } = useWindowDimensions();
  const { illustration, isDark } = useAppTheme();
  const scale = Math.min(1, width / 390, Math.max(0.65, (height - 460) / 260));
  const drag = useSharedValue(0);
  const pan = Gesture.Pan()
    .withTestId("target-swipe")
    .activeOffsetX([-12, 12])
    .failOffsetY([-16, 16])
    .onUpdate(({ translationX }) => {
      drag.set(Math.max(-64, Math.min(64, translationX * 0.5)));
    })
    .onEnd(({ translationX, velocityX }, success) => {
      if (success && (Math.abs(translationX) >= 36 || Math.abs(velocityX) >= 600)) {
        scheduleOnRN(move, translationX < 0 ? 1 : -1);
      }
    })
    .onFinalize(() => {
      drag.set(withTiming(0, { duration: 150 }));
    });
  const motion = useAnimatedStyle(() => ({ transform: [{ translateX: drag.get() }] }));

  // Android SVG gradients require separate color and opacity stops.
  return (
    <GestureDetector gesture={pan}>
      <View
        style={{ height: 260 * scale, alignItems: "center", justifyContent: "center" }}
        testID="target-carousel"
      >
        <View style={{ width: 390, height: 260, transform: [{ scale }] }}>
          <Svg pointerEvents="none" width={378} height={544} style={{ position: "absolute", left: 6, top: -116 }}>
            <Defs>
              <RadialGradient id="glow">
                <Stop offset="0" stopColor={illustration.cardWashStart.slice(0, 7)} stopOpacity={0.1} />
                <Stop offset="1" stopColor={illustration.cardWashEnd.slice(0, 7)} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Ellipse cx={189} cy={272} rx={189} ry={272} fill="url(#glow)" />
          </Svg>
          <Svg width={326} height={45} style={{ position: "absolute", left: 32, top: 246 }}>
            <Defs>
              <RadialGradient id="shadow">
                <Stop offset="0" stopColor={illustration.cardShadow.slice(0, 7)} stopOpacity={isDark ? 0.55 : 0.18} />
                <Stop offset="1" stopColor={illustration.cardShadow.slice(0, 7)} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Ellipse cx={163} cy={22.5} rx={163} ry={22.5} fill="url(#shadow)" />
          </Svg>
          <Animated.View style={[{
            height: 256, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 11,
          }, motion]}>
            {[-1, 0, 1].map((offset) => {
              const page = adjacentTarget(target, offset);
              return (
                <View collapsable={false} key={page} style={{ opacity: offset ? 0.54 : 1 }}>
                  <QuickPanelCard size={offset ? "side" : "center"} target={page} />
                </View>
              );
            })}
          </Animated.View>
        </View>
      </View>
    </GestureDetector>
  );
}
