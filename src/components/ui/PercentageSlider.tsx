import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { AppText } from "./AppText";
import { useBottomSheetScrollLock } from "./BottomSheetScrollLockContext";

export interface PercentageSliderProps {
  label: string;
  value: number;
  onReset?: () => void;
  onValueChange: (value: number) => void;
  onSlidingComplete: (value: number) => void;
  resetAccessibilityLabel?: string;
  resetTestID?: string;
  testID?: string;
}

function percentageFromX(x: number, containerWidth: number): number {
  "worklet";
  const fraction = (x - 12) / (containerWidth - 24);
  return Math.max(0, Math.min(100, Math.round(fraction * 100)));
}

// The editor uses the custom track and round thumb from Control / Slider.
// Claim touches immediately on touch-down so vertical drift never interrupts
// scrubbing, and keep + commit the last dragged value if truly interrupted.
export function PercentageSlider({
  label,
  value,
  onReset,
  onValueChange,
  onSlidingComplete,
  resetAccessibilityLabel,
  resetTestID,
  testID,
}: PercentageSliderProps) {
  const { colors, radii } = useAppTheme();
  const scrollLock = useBottomSheetScrollLock();
  const [width, setWidth] = useState(0);
  const [dragging, setDragging] = useState(false);
  const draggingRef = useRef(false);
  const widthSV = useSharedValue(width);
  const activeSV = useSharedValue(false);
  const lastValueSV = useSharedValue(value);

  useEffect(() => {
    draggingRef.current = dragging;
  }, [dragging]);

  useEffect(() => {
    return () => {
      if (draggingRef.current) {
        draggingRef.current = false;
        scrollLock?.release();
      }
    };
  }, [scrollLock]);

  const handleBegin = (next: number) => {
    scrollLock?.acquire();
    setDragging(true);
    onValueChange(next);
  };

  const handleFinalize = (finalValue: number, changed: boolean) => {
    scrollLock?.release();
    setDragging(false);
    if (changed) {
      onValueChange(finalValue);
    }
    onSlidingComplete(finalValue);
  };

  const panGesture = Gesture.Pan()
    .withTestId(testID ? `${testID}-gesture` : "percentage-slider-gesture")
    .minDistance(0)
    .shouldCancelWhenOutside(false)
    .onTouchesDown((_event, manager) => {
      "worklet";
      if (widthSV.get() > 24) {
        manager.activate();
      }
    })
    .onBegin((event) => {
      "worklet";
      const containerWidth = widthSV.get();
      if (containerWidth <= 24) {
        activeSV.set(false);
        return;
      }
      const next = percentageFromX(event.x, containerWidth);
      activeSV.set(true);
      lastValueSV.set(next);
      scheduleOnRN(handleBegin, next);
    })
    .onStart((event) => {
      "worklet";
      if (!activeSV.get()) return;
      const containerWidth = widthSV.get();
      if (containerWidth <= 24) return;
      const next = percentageFromX(event.x, containerWidth);
      if (next !== lastValueSV.get()) {
        lastValueSV.set(next);
        scheduleOnRN(onValueChange, next);
      }
    })
    .onUpdate((event) => {
      "worklet";
      if (!activeSV.get()) return;
      const containerWidth = widthSV.get();
      if (containerWidth <= 24) return;
      const next = percentageFromX(event.x, containerWidth);
      if (next !== lastValueSV.get()) {
        lastValueSV.set(next);
        scheduleOnRN(onValueChange, next);
      }
    })
    .onFinalize((event, success) => {
      "worklet";
      if (!activeSV.get()) return;
      activeSV.set(false);
      const containerWidth = widthSV.get();
      const previous = lastValueSV.get();
      const finalValue =
        success &&
        containerWidth > 24 &&
        typeof event.x === "number" &&
        Number.isFinite(event.x)
          ? percentageFromX(event.x, containerWidth)
          : previous;
      lastValueSV.set(finalValue);
      scheduleOnRN(handleFinalize, finalValue, finalValue !== previous);
    });

  return (
    <View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <AppText variant="bodyStrong" style={{ flex: 1 }}>
          {label}
        </AppText>
        <AppText tabularNums variant="bodyStrong" tone="highlight">
          {value}%
        </AppText>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        <GestureDetector gesture={panGesture}>
          <View
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={label}
            accessibilityValue={{ min: 0, max: 100, now: value, text: `${value}%` }}
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            collapsable={false}
            onAccessibilityAction={({ nativeEvent }) => {
              const step = nativeEvent.actionName === "increment" ? 1 : -1;
              onSlidingComplete(Math.max(0, Math.min(100, value + step)));
            }}
            onLayout={({ nativeEvent }) => {
              setWidth(nativeEvent.layout.width);
              widthSV.set(nativeEvent.layout.width);
            }}
            style={{
              flex: 1,
              height: 48,
              justifyContent: "center",
              paddingHorizontal: 12,
            }}
            testID={testID}
          >
            <View
              pointerEvents="none"
              style={{
                backgroundColor: colors.borderStrong,
                borderRadius: 3,
                height: 6,
              }}
            >
              <View
                style={{
                  backgroundColor: colors.highlight,
                  borderRadius: 3,
                  height: 6,
                  width: `${value}%`,
                }}
              />
              <View
                style={{
                  backgroundColor: colors.action,
                  borderColor: colors.onAction,
                  borderRadius: 12,
                  borderWidth: 2,
                  height: 24,
                  left: `${value}%`,
                  marginLeft: -12,
                  position: "absolute",
                  top: -9,
                  width: 24,
                }}
              />
            </View>
          </View>
        </GestureDetector>
        {onReset ? (
          <Pressable
            accessibilityLabel={resetAccessibilityLabel ?? label}
            accessibilityRole="button"
            onPress={onReset}
            testID={resetTestID}
            style={({ pressed }) => ({
              alignItems: "center",
              backgroundColor: pressed ? colors.surfacePressed : "transparent",
              borderRadius: radii.full,
              height: 48,
              justifyContent: "center",
              width: 48,
            })}
          >
            <Lucide color={colors.highlight} name="rotate-ccw" size={17} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
