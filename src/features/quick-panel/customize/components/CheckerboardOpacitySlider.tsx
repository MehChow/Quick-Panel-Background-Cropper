import { AppText } from "@/components/ui";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { type GestureResponderEvent, View } from "react-native";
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
  const originalRef = useRef<number | null>(null);
  const lastStepRef = useRef<number>(value);

  const displayValue = draggingValue ?? value;
  const trackWidth = Math.max(0, width - 24);
  const position = (event: GestureResponderEvent) => {
    const fraction = (event.nativeEvent.locationX - 12) / (width - 24);
    return Math.max(0, Math.min(100, Math.round(fraction * 100)));
  };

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
          onAccessibilityAction={({ nativeEvent }) => {
            const step = nativeEvent.actionName === "increment" ? 1 : -1;
            const next = Math.max(0, Math.min(100, value + step));
            onLiveChange(next);
            onComplete(next);
          }}
          onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
          onResponderGrant={(event) => {
            originalRef.current = value;
            onInteractionStart();
            const next = position(event);
            lastStepRef.current = next;
            setDraggingValue(next);
            onLiveChange(next);
          }}
          onResponderMove={(event) => {
            if (originalRef.current === null) return;
            const next = position(event);
            if (next !== lastStepRef.current) {
              lastStepRef.current = next;
              setDraggingValue(next);
              onLiveChange(next);
            }
          }}
          onResponderRelease={(event) => {
            if (originalRef.current === null) return;
            originalRef.current = null;
            const next = position(event);
            setDraggingValue(null);
            onLiveChange(next);
            onComplete(next);
            onInteractionEnd();
          }}
          onResponderTerminate={() => {
            if (originalRef.current !== null) {
              originalRef.current = null;
              setDraggingValue(null);
              onCancel();
            }
            onInteractionEnd();
          }}
          onResponderTerminationRequest={() => false}
          onStartShouldSetResponder={() => width > 24}
          style={{ flex: 1, height: 48, justifyContent: "center", paddingHorizontal: 12 }}
          testID={testID}
        >
          <OpacityTrack displayValue={displayValue} trackWidth={trackWidth} />
        </View>
        {action}
      </View>
    </View>
  );
}
