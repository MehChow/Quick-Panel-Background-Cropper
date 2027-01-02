import { useAppTheme } from "@/theme";
import { View } from "react-native";
import { Gesture, GestureDetector, type LegacyPanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useDerivedValue, type SharedValue } from "react-native-reanimated";
import Svg, { Defs, Ellipse, RadialGradient, Stop } from "react-native-svg";
import type { AdvancedTarget } from "../model/types";
import { QuickPanelCard } from "./QuickPanelCard";
import { pages } from "./targets";
import { cardPlacement, swipeThreshold } from "./useTargetCarousel";

interface TargetCarouselProps {
  target: AdvancedTarget;
  position: SharedValue<number>;
  scale: number;
  pan: LegacyPanGesture;
  selectCard: (index: number) => void;
}

interface CarouselCardProps extends Pick<TargetCarouselProps, "target" | "position" | "selectCard"> {
  selected: boolean;
}

function CarouselCard({ target, selected, position, selectCard }: CarouselCardProps) {
  const index = pages.indexOf(target);
  const placement = useDerivedValue(() => cardPlacement(index - position.get()));
  const motion = useAnimatedStyle(() => ({
    opacity: 0.54 + 0.46 * placement.get().focus,
    transform: [{ translateX: placement.get().x }],
  }));

  const tap = Gesture.Tap()
    .withTestId(`target-tap-${target}`)
    .maxDistance(swipeThreshold)
    // A moving card can slide out from under a stationary finger.
    .shouldCancelWhenOutside(false)
    .onEnd((_, success) => {
      if (success) selectCard(index);
    });

  return (
    <GestureDetector gesture={tap}>
      <Animated.View style={[{ position: "absolute" }, motion]}>
        <QuickPanelCard target={target} size={selected ? "center" : "side"} placement={placement} />
      </Animated.View>
    </GestureDetector>
  );
}

export function TargetCarousel({ target, position, scale, pan, selectCard }: TargetCarouselProps) {
  const { illustration, isDark } = useAppTheme();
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
          <View style={{ height: 256, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            {pages.map((page) => (
              <CarouselCard
                key={page} target={page} selected={page === target}
                position={position} selectCard={selectCard}
              />
            ))}
          </View>
        </View>
      </View>
    </GestureDetector>
  );
}
