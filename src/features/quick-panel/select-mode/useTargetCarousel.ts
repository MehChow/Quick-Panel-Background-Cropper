import { useState } from "react";
import { useWindowDimensions } from "react-native";
import { Gesture } from "react-native-gesture-handler";
import { cancelAnimation, Easing, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";
import type { AdvancedTarget } from "../model/types";
import { useReducedMotionEnabled } from "../shared/useReducedMotionEnabled";
import { pages, targetAt } from "./targets";

// Center to side: half of each card plus the 11 dp gap.
const stride = 140 / 2 + 11 + 104 / 2;
const exitDistance = (390 + 104) / 2;
export const swipeThreshold = 12;

function wrappedOffset(offset: number) {
  "worklet";
  return offset - pages.length * Math.round(offset / pages.length);
}

export function cardPlacement(offset: number) {
  "worklet";
  // Wrap the far card only once it has cleared the 390 dp viewport.
  const slot = wrappedOffset(offset);
  const distance = Math.abs(slot);
  const exitProgress = Math.max(0, distance - 1) * 2;
  return {
    x: distance <= 1 ? slot * stride : Math.sign(slot) * (stride + exitProgress * (exitDistance - stride)),
    focus: Math.max(0, 1 - distance),
  };
}

export function dragPosition(origin: number, destination: number, delta: number) {
  "worklet";
  // Track the finger directly, then add resistance so even a long flick
  // leaves a little travel for the settle. A reversal can catch a moving card.
  const direction = Math.sign(delta);
  const available = 1 + direction * (destination - origin);
  if (available <= 0) return origin;
  const progress = Math.abs(delta) / available;
  const travel = progress <= 0.5 ? progress : 1 - 0.25 / progress;
  return origin + direction * travel * available;
}

export function useTargetCarousel(initial: AdvancedTarget) {
  const { width, height } = useWindowDimensions();
  const scale = Math.min(1, width / 390, Math.max(0.65, (height - 460) / 260));
  const reducedMotion = useReducedMotionEnabled();
  const [target, setTarget] = useState(initial);
  // Keep continuous page coordinates across the seam in both directions.
  const position = useSharedValue(pages.indexOf(target));
  const destination = useSharedValue(pages.indexOf(target));
  const origin = useSharedValue(0);

  function settle(index: number) {
    "worklet";
    destination.set(index);
    if (reducedMotion) {
      position.set(index);
      scheduleOnRN(setTarget, targetAt(index));
      return;
    }
    const remaining = Math.min(1, Math.abs(index - position.get()));
    position.set(withTiming(index, {
      duration: 140 + 160 * remaining,
      easing: Easing.out(Easing.quad),
    }, (finished) => {
      if (finished) scheduleOnRN(setTarget, targetAt(index));
    }));
  }

  function move(direction: -1 | 1) {
    scheduleOnUI(() => {
      "worklet";
      settle(destination.get() + direction);
    });
  }

  function selectCard(index: number) {
    "worklet";
    if (targetAt(destination.get()) === pages[index]) return;
    // Follow the visible copy of the tapped card, even mid-slide across the loop.
    const current = position.get();
    settle(Math.round(current + wrappedOffset(index - current)));
  }

  const pan = Gesture.Pan()
    .withTestId("target-swipe")
    .activeOffsetX([-swipeThreshold, swipeThreshold])
    .failOffsetY([-16, 16])
    .onStart(() => {
      cancelAnimation(position);
      origin.set(position.get());
    })
    .onUpdate(({ translationX }) => {
      if (reducedMotion) return;
      const delta = -translationX / (stride * scale);
      position.set(dragPosition(origin.get(), destination.get(), delta));
    })
    .onEnd(({ translationX, velocityX }, success) => {
      const flick = Math.abs(velocityX) >= 600;
      if (!success || (!flick && Math.abs(translationX) < 36)) {
        settle(destination.get());
        return;
      }
      const forward = (flick ? velocityX : translationX) < 0;
      settle(destination.get() + (forward ? 1 : -1));
    });

  return { target, move, position, scale, pan, destination, selectCard };
}
