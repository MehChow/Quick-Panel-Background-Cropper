import type { QpbcTheme } from "@/theme";
import { Pressable, Text, View } from "react-native";
import type { ProbeCopy, ProbeLocale } from "./probe-copy";

export type WidthPreviewMode = "auto" | 320 | 390;

interface ProbeHeaderControlsProps {
  activeLocale: ProbeLocale;
  blockedDismissAttempts: number;
  copy: ProbeCopy;
  fontScale: number;
  insets: { bottom: number; top: number };
  lastEvent: string;
  onBack: () => void;
  onSelectLocale: (locale: ProbeLocale) => void;
  onSelectWidth: (mode: WidthPreviewMode) => void;
  theme: QpbcTheme;
  widthMode: WidthPreviewMode;
  windowSize: { height: number; width: number };
}

export function ProbeHeaderControls({
  activeLocale,
  blockedDismissAttempts,
  copy,
  fontScale,
  insets,
  lastEvent,
  onBack,
  onSelectLocale,
  onSelectWidth,
  theme,
  widthMode,
  windowSize,
}: ProbeHeaderControlsProps) {
  const { colors, radii, spacing, typography } = theme;
  const navModeLabel = insets.bottom >= 40 ? "3-button" : "Gesture";

  return (
    <View style={{ gap: spacing.compact }}>
      <View style={{ alignItems: "center", flexDirection: "row", justifyContent: "space-between" }}>
        <Pressable
          onPress={onBack}
          style={{
            alignItems: "center",
            backgroundColor: colors.actionSecondary,
            borderColor: colors.actionSecondaryBorder,
            borderRadius: radii.action,
            borderWidth: 1,
            justifyContent: "center",
            minHeight: 48,
            paddingHorizontal: 14,
          }}
          testID="probe-back-btn"
        >
          <Text style={[typography.bodyStrong, { color: colors.ink }]}>{copy.back}</Text>
        </Pressable>
        <Text style={[typography.micro, { color: colors.highlight }]}>
          {`${theme.scheme.toUpperCase()} · ${navModeLabel} · ${activeLocale}`}
        </Text>
      </View>

      <View
        style={{
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radii.large,
          borderWidth: 1,
          gap: spacing.sm,
          padding: spacing.md,
        }}
      >
        <Text style={[typography.title, { color: colors.ink }]}>{copy.title}</Text>
        <Text style={[typography.caption, { color: colors.secondary }]}>{copy.subtitle}</Text>
        <Text style={[typography.micro, { color: colors.muted }]} testID="probe-metrics-readout">
          {`Win ${Math.round(windowSize.width)}×${Math.round(windowSize.height)} · Clamp:${widthMode} · Insets T:${Math.round(insets.top)} B:${Math.round(insets.bottom)} · fontScale:${fontScale.toFixed(2)}`}
        </Text>
        <Text style={[typography.micro, { color: colors.highlight }]} testID="probe-event-log">
          {`Last: ${lastEvent} · Blocked dialog closes: ${blockedDismissAttempts}`}
        </Text>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {(["auto", 320, 390] as const).map((mode) => {
            const selected = widthMode === mode;
            return (
              <Pressable
                key={String(mode)}
                onPress={() => onSelectWidth(mode)}
                style={{
                  backgroundColor: selected ? colors.surfaceActive : colors.surfaceElevated,
                  borderColor: selected ? colors.highlight : colors.border,
                  borderRadius: radii.small,
                  borderWidth: 1,
                  paddingHorizontal: 10,
                  paddingVertical: 8,
                }}
                testID={`probe-width-${mode}`}
              >
                <Text style={[typography.micro, { color: selected ? colors.highlight : colors.ink }]}>
                  {mode === "auto" ? "Auto W" : `${mode}dp`}
                </Text>
              </Pressable>
            );
          })}
          {(["en", "zh-TW", "es"] as const).map((loc) => {
            const selected = activeLocale === loc;
            return (
              <Pressable
                key={loc}
                onPress={() => onSelectLocale(loc)}
                style={{
                  backgroundColor: selected ? colors.surfaceActive : colors.surfaceElevated,
                  borderColor: selected ? colors.highlight : colors.border,
                  borderRadius: radii.small,
                  borderWidth: 1,
                  paddingHorizontal: 10,
                  paddingVertical: 8,
                }}
                testID={`probe-locale-${loc}`}
              >
                <Text style={[typography.micro, { color: selected ? colors.highlight : colors.ink }]}>
                  {loc}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
