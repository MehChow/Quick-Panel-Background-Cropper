import { AppText } from "@/components/ui";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { OpacityTrack } from "./OpacityTrack";

interface CheckerboardOpacitySliderProps {
  action?: React.ReactNode;
  pending?: boolean;
  label: string;
  onCancel: () => void;
  onComplete: (value: number) => void;
  onInteractionEnd: () => void;
  onInteractionStart: () => void;
  onLiveChange: (value: number) => void;
  testID?: string;
  value: number;
}

function opacityFromX(x: number, containerWidth: number): number {
  "worklet";
  const fraction = (x - 12) / (containerWidth - 24);
  return Math.max(0, Math.min(100, Math.round(fraction * 100)));
}

export function CheckerboardOpacitySlider({
  action,
  pending,
  label,
  onCancel,
  onComplete,
  onInteractionEnd,
  onInteractionStart,
  onLiveChange,
  testID,
  value,
}: CheckerboardOpacitySliderProps) {
  const { t } = useTranslation();
  const [width, setWidth] = useState(0);
  const [draggingValue, setDraggingValue] = useState<number | null>(null);
  const interactingRef = useRef(false);
  const onInteractionEndRef = useRef(onInteractionEnd);

  const widthSV = useSharedValue(width);
  const activeSV = useSharedValue(false);
  const lastStepSV = useSharedValue(value);

  useEffect(() => {
    interactingRef.current = draggingValue !== null;
  }, [draggingValue]);

  useEffect(() => {
    onInteractionEndRef.current = onInteractionEnd;
  }, [onInteractionEnd]);

  useEffect(() => {
    return () => {
      if (interactingRef.current) {
        interactingRef.current = false;
        onInteractionEndRef.current();
      }
    };
  }, []);

  const displayValue = draggingValue ?? value;
  const trackWidth = Math.max(0, width - 24);

  const handleBegin = (next: number) => {
    onInteractionStart();
    setDraggingValue(next);
    onLiveChange(next);
  };

  const handleStep = (next: number) => {
    setDraggingValue(next);
    onLiveChange(next);
  };

  const handleCommit = (finalValue: number) => {
    setDraggingValue(null);
    onLiveChange(finalValue);
    onComplete(finalValue);
    onInteractionEnd();
  };

  const handleTapCommit = (finalValue: number) => {
    setDraggingValue(null);
    onLiveChange(finalValue);
    onComplete(finalValue);
  };

  const handleCancel = () => {
    setDraggingValue(null);
    onCancel();
    onInteractionEnd();
  };

  // Claim touches immediately in the slider's own coordinate space so vertical
  // drift never crosses sibling hit targets or lets the sheet ScrollView steal
  // the drag. Pair with Tap so quick taps that release before pan activation
  // still jump to and commit the tapped position.
  const panGesture = Gesture.Pan()
    .withTestId(testID ? `${testID}-gesture` : "checkerboard-opacity-slider-gesture")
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
      const next = opacityFromX(event.x, containerWidth);
      activeSV.set(true);
      lastStepSV.set(next);
      scheduleOnRN(handleBegin, next);
    })
    .onStart((event) => {
      "worklet";
      if (!activeSV.get()) return;
      const containerWidth = widthSV.get();
      if (containerWidth <= 24) return;
      const next = opacityFromX(event.x, containerWidth);
      if (next !== lastStepSV.get()) {
        lastStepSV.set(next);
        scheduleOnRN(handleStep, next);
      }
    })
    .onUpdate((event) => {
      "worklet";
      if (!activeSV.get()) return;
      const containerWidth = widthSV.get();
      if (containerWidth <= 24) return;
      const next = opacityFromX(event.x, containerWidth);
      if (next !== lastStepSV.get()) {
        lastStepSV.set(next);
        scheduleOnRN(handleStep, next);
      }
    })
    .onFinalize((event, success) => {
      "worklet";
      if (!activeSV.get()) return;
      activeSV.set(false);
      if (!success) {
        scheduleOnRN(handleCancel);
        return;
      }
      const containerWidth = widthSV.get();
      const previous = lastStepSV.get();
      const finalValue =
        containerWidth > 24 &&
        typeof event.x === "number" &&
        Number.isFinite(event.x)
          ? opacityFromX(event.x, containerWidth)
          : previous;
      lastStepSV.set(finalValue);
      scheduleOnRN(handleCommit, finalValue);
    });

  const tapGesture = Gesture.Tap()
    .withTestId(testID ? `${testID}-tap` : "checkerboard-opacity-slider-tap")
    .onEnd((event, success) => {
      "worklet";
      if (!success) return;
      const containerWidth = widthSV.get();
      if (containerWidth <= 24) return;
      if (typeof event.x !== "number" || !Number.isFinite(event.x)) return;
      const finalValue = opacityFromX(event.x, containerWidth);
      lastStepSV.set(finalValue);
      scheduleOnRN(handleTapCommit, finalValue);
    });

  const sliderGesture = Gesture.Exclusive(panGesture, tapGesture);

  const mixed = pending && displayValue === value;
  const readoutText = mixed
    ? t("customize.appearanceMixed")
    : displayValue === 0
      ? t("customize.appearanceOpacityHidden")
      : `${displayValue}%`;

  return (
    <View style={{ width: "100%", minHeight: 80, justifyContent: "flex-end" }}>
      <View style={{ alignItems: "center", flexDirection: "row", gap: 8 }}>
        <AppText style={{ flex: 1 }} tone="ink" variant="bodyStrong">
          {label}
        </AppText>
        <AppText
          tabularNums
          testID={testID ? `${testID}-value` : undefined}
          tone={mixed || displayValue === 0 ? "muted" : "highlight"}
          variant="bodyStrong"
        >
          {readoutText}
        </AppText>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <GestureDetector gesture={sliderGesture}>
          <View
            accessible
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            accessibilityLabel={label}
            accessibilityRole="adjustable"
            accessibilityValue={{
              max: 100,
              min: 0,
              now: displayValue,
              text: readoutText,
            }}
            collapsable={false}
            onAccessibilityAction={({ nativeEvent }) => {
              const step = nativeEvent.actionName === "increment" ? 1 : -1;
              const next = Math.max(0, Math.min(100, value + step));
              onLiveChange(next);
              onComplete(next);
            }}
            onLayout={({ nativeEvent }) => {
              setWidth(nativeEvent.layout.width);
              widthSV.set(nativeEvent.layout.width);
            }}
            style={{ flex: 1, height: 48, justifyContent: "center", paddingHorizontal: 12 }}
            testID={testID}
          >
            <OpacityTrack displayValue={displayValue} trackWidth={trackWidth} />
          </View>
        </GestureDetector>
        {action}
      </View>
    </View>
  );
}
