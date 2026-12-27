import { useAppTheme } from "@/theme";
import { useRef, useState } from "react";
import { View, type GestureResponderEvent } from "react-native";
import { AppText } from "./AppText";

export interface PercentageSliderProps {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  onSlidingComplete: (value: number) => void;
  testID?: string;
}

// The editor uses the custom track and round thumb from Control / Slider.
// Keep the touch surface fixed so local coordinates include both end stops.
export function PercentageSlider({ label, value, onValueChange, onSlidingComplete, testID }: PercentageSliderProps) {
  const { colors } = useAppTheme();
  const [width, setWidth] = useState(0);
  const original = useRef<number | null>(null);
  const position = (event: GestureResponderEvent) => {
    const fraction = (event.nativeEvent.locationX - 12) / (width - 24);
    return Math.max(0, Math.min(100, Math.round(fraction * 100)));
  };
  return (
    <View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <AppText variant="bodyStrong" style={{ flex: 1 }}>{label}</AppText>
        <AppText tabularNums variant="bodyStrong" tone="highlight">{value}%</AppText>
      </View>
      <View accessible accessibilityRole="adjustable" accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: 100, now: value, text: value + "%" }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={({ nativeEvent }) => {
          const step = nativeEvent.actionName === "increment" ? 1 : -1;
          onSlidingComplete(Math.max(0, Math.min(100, value + step)));
        }}
        testID={testID}
        style={{ height: 48, paddingHorizontal: 12, justifyContent: "center" }}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
        onStartShouldSetResponder={() => width > 24}
        onResponderGrant={(event) => {
          original.current = value;
          onValueChange(position(event));
        }}
        onResponderMove={(event) => {
          if (original.current !== null) onValueChange(position(event));
        }}
        onResponderRelease={(event) => {
          if (original.current === null) return;
          original.current = null;
          onSlidingComplete(position(event));
        }}
        onResponderTerminate={() => {
          if (original.current !== null) onValueChange(original.current);
          original.current = null;
        }}>
        <View pointerEvents="none" style={{ backgroundColor: colors.borderStrong, height: 6, borderRadius: 3 }}>
          <View style={{ backgroundColor: colors.highlight, height: 6, borderRadius: 3, width: `${value}%` }} />
          <View style={{ position: "absolute", top: -9, left: `${value}%`, marginLeft: -12,
            height: 24, width: 24, borderRadius: 12, backgroundColor: colors.action,
            borderColor: colors.onAction, borderWidth: 2 }} />
        </View>
      </View>
    </View>
  );
}
