import type { QpbcTheme } from "@/theme";
import { Image } from "expo-image";
import { useRef } from "react";
import { Pressable, Text, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import type { ProbeCopy } from "./probe-copy";
import { type CaptureViewInstance, useGestureCaptureProbe } from "./useGestureCaptureProbe";

interface ProbeGestureCaptureSectionProps {
  copy: ProbeCopy;
  onLog: (entry: string) => void;
  theme: QpbcTheme;
}

export function ProbeGestureCaptureSection({ copy, onLog, theme }: ProbeGestureCaptureSectionProps) {
  const { colors, radii, spacing, typography } = theme;
  const captureViewRef = useRef<CaptureViewInstance | null>(null);
  const probe = useGestureCaptureProbe(onLog);

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderRadius: radii.large,
        borderWidth: 1,
        gap: spacing.compact,
        padding: spacing.md,
      }}
      testID="probe-gesture-capture-section"
    >
      <Text style={[typography.section, { color: colors.ink }]}>{`04 · ${copy.captureTitle}`}</Text>
      <Text style={[typography.caption, { color: colors.secondary }]}>
        {`Offset (${probe.offsetReadout.x}, ${probe.offsetReadout.y}) · ${probe.captureStatus}`}
      </Text>

      <GestureDetector gesture={probe.panGesture}>
        <View
          collapsable={false}
          ref={captureViewRef}
          style={{
            alignItems: "center",
            backgroundColor: "#1E1630",
            borderColor: theme.calibration.overlay.outer,
            borderRadius: radii.action,
            borderWidth: 2,
            height: 132,
            justifyContent: "center",
            overflow: "hidden",
            width: "100%",
          }}
          testID="probe-rn-gesture-surface"
        >
          <Animated.View
            style={[
              {
                alignItems: "center",
                backgroundColor: "#7E5BA8",
                borderColor: "#FFFFFF",
                borderRadius: 20,
                borderWidth: 2,
                height: 60,
                justifyContent: "center",
                width: 136,
              },
              probe.animatedBoxStyle,
            ]}
          >
            <Text style={[typography.bodyStrong, { color: "#FFFFFF" }]}>Wi-Fi</Text>
          </Animated.View>
        </View>
      </GestureDetector>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <Pressable
          onPress={probe.handleReset}
          style={{
            alignItems: "center",
            backgroundColor: colors.actionSecondary,
            borderColor: colors.actionSecondaryBorder,
            borderRadius: radii.action,
            borderWidth: 1,
            flex: 1,
            justifyContent: "center",
            minHeight: 48,
          }}
          testID="probe-gesture-reset"
        >
          <Text style={[typography.bodyStrong, { color: colors.ink }]}>{copy.resetGesture}</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            void probe.handleCapture(captureViewRef.current);
          }}
          style={{
            alignItems: "center",
            backgroundColor: colors.action,
            borderRadius: radii.action,
            flex: 1,
            justifyContent: "center",
            minHeight: 48,
          }}
          testID="probe-viewshot-capture"
        >
          <Text style={[typography.bodyStrong, { color: colors.onAction }]}>{copy.captureButton}</Text>
        </Pressable>
      </View>

      {probe.captureUri ? (
        <View style={{ alignItems: "center", flexDirection: "row", gap: 12 }}>
          <Image
            contentFit="cover"
            source={{ uri: probe.captureUri }}
            style={{
              borderColor: colors.borderStrong,
              borderRadius: radii.small,
              borderWidth: 1,
              height: 56,
              width: 56,
            }}
            testID="probe-viewshot-thumbnail"
          />
          <Text numberOfLines={2} style={[typography.micro, { color: colors.success, flex: 1 }]}>
            {`Exported PNG verified via expo-image\n${probe.captureUri}`}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
