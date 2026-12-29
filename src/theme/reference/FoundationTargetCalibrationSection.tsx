import { Text, View } from "react-native";
import type { QpbcTheme, ThemeTargetMode } from "../types";

interface FoundationTargetCalibrationSectionProps {
  theme: QpbcTheme;
}

const TARGET_MODES: readonly ThemeTargetMode[] = [
  "controls",
  "buttons",
  "combined",
  "neutral",
];

const FIXED_SAMPLE_HEX = "#FF6B35";

export function FoundationTargetCalibrationSection({
  theme,
}: FoundationTargetCalibrationSectionProps) {
  const { artwork, calibration, colors, illustration, radii, spacing, targets, typography } = theme;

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
      testID="theme-reference-targets-calibration"
    >
      <Text style={[typography.section, { color: colors.ink }]}>
        02 · Targets, Calibration & Artwork
      </Text>
      <Text style={[typography.caption, { color: colors.secondary }]}>
        {`Illustration track: ${illustration.track} · idleStroke: ${illustration.idleStroke}`}
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        {TARGET_MODES.map((mode) => {
          const entry = targets[mode];
          return (
            <View
              key={mode}
              style={{
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                borderRadius: radii.small,
                borderWidth: 1,
                flexGrow: 1,
                gap: spacing.xs,
                minWidth: "47%",
                padding: spacing.sm,
              }}
            >
              <Text style={[typography.micro, { color: colors.ink }]}>{mode}</Text>
              <View style={{ flexDirection: "row", gap: spacing.xs }}>
                <View
                  style={{
                    backgroundColor: entry.control.background,
                    borderColor: entry.control.stroke,
                    borderRadius: radii.small,
                    borderWidth: 1.5,
                    height: 16,
                    width: 28,
                  }}
                />
                <View
                  style={{
                    backgroundColor: entry.control.track,
                    borderRadius: radii.full,
                    height: 16,
                    width: 24,
                  }}
                />
                <View
                  style={{
                    backgroundColor: entry.button.background,
                    borderColor: entry.button.stroke,
                    borderRadius: radii.small,
                    borderWidth: 1.5,
                    height: 16,
                    width: 28,
                  }}
                />
              </View>
            </View>
          );
        })}
      </View>

      <Text style={[typography.micro, { color: colors.muted }]}>
        CALIBRATION · UI SWATCHES vs SCREENSHOT OVERLAY
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }}>
        {(["control", "button", "completed", "outer", "overlap"] as const).map((key) => (
          <View
            key={key}
            style={{
              alignItems: "center",
              backgroundColor: colors.surfaceElevated,
              borderColor: calibration.ui[key],
              borderRadius: radii.small,
              borderWidth: 1.5,
              flexDirection: "row",
              gap: spacing.xs,
              paddingHorizontal: spacing.sm,
              paddingVertical: spacing.xs,
            }}
          >
            <View
              style={{
                backgroundColor: calibration.overlay[key],
                borderRadius: radii.full,
                height: 10,
                width: 10,
              }}
            />
            <Text style={[typography.micro, { color: calibration.ui[key] }]}>
              {key}
            </Text>
          </View>
        ))}
      </View>

      <Text style={[typography.micro, { color: colors.muted }]}>
        ARTWORK (THEME-INDEPENDENT)
      </Text>
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        {[
          { label: "Neutral Light", hex: artwork.identifierNeutralLight, ink: "#14141A" },
          { label: "Neutral Dark", hex: artwork.identifierNeutralDark, ink: "#FFFFFF" },
          { label: "Sample HEX", hex: FIXED_SAMPLE_HEX, ink: "#FFFFFF" },
        ].map((item) => (
          <View
            key={item.label}
            style={{
              backgroundColor: item.hex,
              borderColor: colors.borderStrong,
              borderRadius: radii.small,
              borderWidth: 1,
              flex: 1,
              padding: spacing.sm,
            }}
          >
            <Text style={[typography.micro, { color: item.ink }]}>{item.label}</Text>
            <Text style={[typography.caption, { color: item.ink }]}>{item.hex}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
