import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import {
  getSnapSensitivityFromSliderValue,
  getSnapSensitivitySliderValue,
  type SnapSensitivity,
} from "../../../model/snap-sensitivity";

interface Props {
  onValueChange: (value: SnapSensitivity) => void;
  value: SnapSensitivity;
}

const stopOrder: readonly SnapSensitivity[] = ["low", "balanced", "strong"];

export function AdvancedSnapSensitivityControl({ onValueChange, value }: Props) {
  const { t } = useTranslation();
  const { colors, radii } = useAppTheme();
  const [trackWidth, setTrackWidth] = useState(0);
  const selectedValue = getSnapSensitivitySliderValue(value);
  const lastEmitted = useSharedValue(selectedValue);
  const widthValue = useSharedValue(trackWidth);

  useEffect(() => {
    lastEmitted.set(selectedValue);
  }, [lastEmitted, selectedValue]);

  useEffect(() => {
    widthValue.set(trackWidth);
  }, [trackWidth, widthValue]);

  const emitAtX = (locationX: number) => {
    "worklet";
    const width = widthValue.get();
    if (width <= 0) return;
    const stepped = Math.max(0, Math.min(2, Math.round(Math.max(0, Math.min(1, locationX / width)) * 2)));
    if (lastEmitted.get() === stepped) return;
    lastEmitted.set(stepped);
    scheduleOnRN(onValueChange, getSnapSensitivityFromSliderValue(stepped));
  };

  const gesture = Gesture.Pan()
    .withTestId("advanced-snap-sensitivity-pan")
    .minDistance(0)
    .onBegin((event) => emitAtX(event.x))
    .onUpdate((event) => emitAtX(event.x));
  const pct = (selectedValue / 2) * 100;
  const thumbMarginLeft = selectedValue === 0 ? 0 : selectedValue === 2 ? -16 : -8;
  const labels = {
    low: t("advancedCalibration.snapStrengthLow"),
    balanced: t("advancedCalibration.snapStrengthBalanced"),
    strong: t("advancedCalibration.snapStrengthStrong"),
  };

  return (
    <View style={{
      backgroundColor: colors.surfaceElevated, borderColor: colors.border,
      borderRadius: radii.action, borderWidth: 1, gap: 4, paddingHorizontal: 16, paddingVertical: 10,
    }}>
      <AppText style={{ letterSpacing: 0.6, textTransform: "uppercase" }} tone="muted" variant="micro">
        {t("advancedCalibration.snapStrengthTitle")}
      </AppText>
      <View style={{ position: "relative" }} testID="advanced-snap-sensitivity-track">
        <GestureDetector gesture={gesture}>
          <View
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            accessibilityLabel={t("advancedCalibration.snapStrengthTitle")}
            accessibilityRole="adjustable"
            accessibilityValue={{ max: 2, min: 0, now: selectedValue, text: labels[value] }}
            accessible
            onAccessibilityAction={(event) => {
              const next = Math.max(0, Math.min(2, selectedValue + (event.nativeEvent.actionName === "increment" ? 1 : -1)));
              if (next !== selectedValue) onValueChange(getSnapSensitivityFromSliderValue(next));
            }}
            onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
            style={{ height: 32, justifyContent: "center", width: "100%" }}
            testID="advanced-snap-sensitivity-slider"
          >
            <View style={{ backgroundColor: colors.borderStrong, borderRadius: radii.full, height: 6, overflow: "hidden", width: "100%" }}>
              <View style={{ backgroundColor: colors.highlight, borderRadius: radii.full, height: 6, width: `${pct}%` }} />
            </View>
            <View
              pointerEvents="none"
              style={{
                backgroundColor: colors.surfaceElevated, borderColor: colors.highlight, borderRadius: 8,
                borderWidth: 2, height: 16, left: `${pct}%`, marginLeft: thumbMarginLeft,
                position: "absolute", width: 16, zIndex: 2,
              }}
              testID="advanced-snap-sensitivity-thumb"
            />
          </View>
        </GestureDetector>
        <View
          pointerEvents="none"
          style={{ alignItems: "center", flexDirection: "row", justifyContent: "space-between", left: 0, position: "absolute", right: 0, top: 12 }}
          testID="advanced-snap-sensitivity-stops"
        >
          {stopOrder.map((stop, index) => (
            <View
              key={stop}
              style={{ backgroundColor: colors.muted, borderRadius: 4, height: 8, opacity: selectedValue >= index ? 0 : 1, width: 8 }}
              testID={`advanced-snap-sensitivity-stop-${stop}`}
            />
          ))}
        </View>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        {stopOrder.map((stop, index) => {
          const isSelected = value === stop;
          const align = index === 0 ? "left" : index === 1 ? "center" : "right";
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              hitSlop={8}
              key={stop}
              onPress={() => onValueChange(stop)}
              style={{ flex: 1 }}
              testID={`advanced-snap-sensitivity-label-${stop}`}
            >
              <AppText align={align} style={{ fontWeight: isSelected ? "700" : "500" }} tone={isSelected ? "ink" : "muted"} variant="micro">
                {labels[stop]}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
