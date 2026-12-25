import type { QpbcTheme } from "@/theme";
import { useState } from "react";
import { Text, View } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

interface ProbeGestureSliderProps {
  label: string;
  onChange: (value: number) => void;
  onCommit: (value: number) => void;
  theme: QpbcTheme;
  value: number;
}

export function ProbeGestureSlider({
  label,
  onChange,
  onCommit,
  theme,
  value,
}: ProbeGestureSliderProps) {
  const { colors, radii, typography } = theme;
  const [trackWidth, setTrackWidth] = useState(280);
  const trackWidthShared = useSharedValue(280);

  const panGesture = Gesture.Pan()
    .activeOffsetX([-4, 4])
    .failOffsetY([-24, 24])
    .onBegin((event) => {
      "worklet";
      const safeWidth = Math.max(1, trackWidthShared.get());
      const pct = Math.max(0, Math.min(100, Math.round((event.x / safeWidth) * 100)));
      scheduleOnRN(onChange, pct);
    })
    .onUpdate((event) => {
      "worklet";
      const safeWidth = Math.max(1, trackWidthShared.get());
      const pct = Math.max(0, Math.min(100, Math.round((event.x / safeWidth) * 100)));
      scheduleOnRN(onChange, pct);
    })
    .onEnd((event) => {
      "worklet";
      const safeWidth = Math.max(1, trackWidthShared.get());
      const pct = Math.max(0, Math.min(100, Math.round((event.x / safeWidth) * 100)));
      scheduleOnRN(onCommit, pct);
    });

  const ratio = Math.max(0, Math.min(1, value / 100));
  const thumbLeft = Math.max(0, Math.min(trackWidth - 24, ratio * trackWidth - 12));

  return (
    <GestureHandlerRootView style={{ width: "100%" }}>
      <View
        style={{
          backgroundColor: colors.surfaceElevated,
          borderColor: colors.border,
          borderRadius: radii.action,
          borderWidth: 1,
          gap: 8,
          paddingHorizontal: 14,
          paddingVertical: 10,
          width: "100%",
        }}
        testID="probe-gesture-slider"
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={[typography.micro, { color: colors.muted }]}>{label}</Text>
          <Text style={[typography.caption, { color: colors.ink }]}>{`${value}%`}</Text>
        </View>
        <GestureDetector gesture={panGesture}>
          <View
            onLayout={(event) => {
              const width = event.nativeEvent.layout.width;
              if (width > 0) {
                setTrackWidth(width);
                trackWidthShared.set(width);
              }
            }}
            style={{ height: 36, justifyContent: "center", width: "100%" }}
          >
            <View
              style={{
                backgroundColor: colors.canvas,
                borderRadius: radii.full,
                height: 8,
                overflow: "hidden",
                width: "100%",
              }}
            >
              <View
                style={{
                  backgroundColor: colors.highlight,
                  borderRadius: radii.full,
                  height: 8,
                  width: `${value}%`,
                }}
              />
            </View>
            <View
              style={{
                backgroundColor: colors.action,
                borderColor: colors.onAction,
                borderRadius: 12,
                borderWidth: 2,
                height: 24,
                left: thumbLeft,
                position: "absolute",
                width: 24,
              }}
            />
          </View>
        </GestureDetector>
      </View>
    </GestureHandlerRootView>
  );
}
