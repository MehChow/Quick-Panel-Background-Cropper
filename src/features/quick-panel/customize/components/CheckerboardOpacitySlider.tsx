import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { LinearGradient } from "expo-linear-gradient";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { type GestureResponderEvent, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

interface CheckerboardOpacitySliderProps {
  label: string;
  onCancel: () => void;
  onComplete: (value: number) => void;
  onInteractionEnd: () => void;
  onInteractionStart: () => void;
  onLiveChange: (value: number) => void;
  testID?: string;
  value: number;
}

function buildCheckerPath(trackWidth: number): string {
  const cell = 4;
  const cols = Math.max(1, Math.ceil(trackWidth / cell));
  let path = "";
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      if ((row + col) % 2 === 0) {
        path += `M${col * cell},${row * cell}h${cell}v${cell}h-${cell}Z`;
      }
    }
  }
  return path;
}

export function CheckerboardOpacitySlider({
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
  const { colors, isDark } = useAppTheme();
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

  const readoutText =
    displayValue === 0
      ? t("customize.appearanceOpacityHidden")
      : `${displayValue}%`;

  const checkerBase = isDark ? "#2A2438" : "#EFE6D8";
  const checkerAlt = isDark ? "#453D58" : "#CBBBA6";

  return (
    <View style={{ width: "100%" }}>
      <View style={{ alignItems: "center", flexDirection: "row", gap: 8 }}>
        <AppText style={{ flex: 1 }} tone="ink" variant="bodyStrong">
          {label}
        </AppText>
        <AppText
          tabularNums
          testID={testID ? `${testID}-value` : undefined}
          tone={displayValue === 0 ? "muted" : "highlight"}
          variant="bodyStrong"
        >
          {readoutText}
        </AppText>
      </View>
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
        style={{ height: 48, justifyContent: "center", paddingHorizontal: 12 }}
        testID={testID}
      >
        <View pointerEvents="none" style={{ height: 8, width: "100%" }}>
          <View
            style={{
              backgroundColor: checkerBase,
              borderRadius: 4,
              height: 8,
              overflow: "hidden",
              width: "100%",
            }}
          >
            {trackWidth > 0 ? (
              <Svg
                height={8}
                style={StyleSheet.absoluteFill}
                width={trackWidth}
              >
                <Path d={buildCheckerPath(trackWidth)} fill={checkerAlt} />
              </Svg>
            ) : null}
            <LinearGradient
              colors={["transparent", colors.highlight]}
              end={{ x: 1, y: 0.5 }}
              start={{ x: 0, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
          </View>
          <View
            style={{
              backgroundColor: colors.action,
              borderColor: colors.onAction,
              borderRadius: 12,
              borderWidth: 2,
              height: 24,
              left: `${displayValue}%`,
              marginLeft: -12,
              position: "absolute",
              top: -8,
              width: 24,
            }}
          />
        </View>
      </View>
    </View>
  );
}
