import { Text, View } from "react-native";
import type { QpbcTheme } from "../types";

interface FoundationColorSwatchesProps {
  theme: QpbcTheme;
}

interface SwatchItem {
  label: string;
  value: string;
  background: string;
  foreground: string;
  border?: string;
}

export function FoundationColorSwatches({
  theme,
}: FoundationColorSwatchesProps) {
  const { colors, radii, spacing, states, typography } = theme;
  const swatches: SwatchItem[] = [
    { label: "Canvas", value: colors.canvas, background: colors.canvas, foreground: colors.ink, border: colors.border },
    { label: "CanvasEnd", value: colors.canvasEnd, background: colors.canvasEnd, foreground: colors.ink, border: colors.border },
    { label: "Surface", value: colors.surface, background: colors.surface, foreground: colors.ink, border: colors.border },
    { label: "SurfaceElevated", value: colors.surfaceElevated, background: colors.surfaceElevated, foreground: colors.ink, border: colors.borderStrong },
    { label: "SurfaceActive", value: colors.surfaceActive, background: colors.surfaceActive, foreground: colors.ink, border: colors.highlight },
    { label: "Action", value: colors.action, background: colors.action, foreground: colors.onAction },
    { label: "ActionPressed", value: states.actionPressed, background: states.actionPressed, foreground: colors.onAction },
    { label: "ActionSecondary", value: colors.actionSecondary, background: colors.actionSecondary, foreground: colors.ink, border: colors.actionSecondaryBorder },
    { label: "ConfigRow", value: colors.configurationRow, background: colors.configurationRow, foreground: colors.ink, border: colors.configurationBorder },
    { label: "Success", value: colors.success, background: colors.successSurface, foreground: colors.success, border: colors.success },
    { label: "Warning", value: colors.warning, background: colors.warningSurface, foreground: colors.warning, border: colors.warning },
    { label: "Error", value: colors.error, background: colors.errorSurface, foreground: colors.error, border: colors.error },
    { label: "Built-in Chip", value: colors.chipBuiltInAccent, background: colors.chipBuiltInSurface, foreground: colors.chipBuiltInAccent, border: colors.chipBuiltInBorder },
    { label: "Custom Chip", value: colors.chipCustomAccent, background: colors.chipCustomSurface, foreground: colors.chipCustomAccent, border: colors.chipCustomBorder },
    { label: "Mixed Opacity", value: colors.appearanceMixedOpacity, background: colors.surfaceElevated, foreground: colors.appearanceMixedOpacity, border: colors.borderStrong },
    { label: "Focus Ring", value: states.focusRingColor, background: colors.surfaceElevated, foreground: colors.highlight, border: states.focusRingColor },
  ];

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
      testID="theme-reference-swatches"
    >
      <Text style={[typography.section, { color: colors.ink }]}>
        01 · Semantic Colors & States
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        {swatches.map((item) => (
          <View
            key={item.label}
            style={{
              backgroundColor: item.background,
              borderColor: item.border ?? colors.border,
              borderRadius: radii.small,
              borderWidth: item.label === "Focus Ring" ? states.focusRingWidth : 1,
              minWidth: "47%",
              flexGrow: 1,
              padding: spacing.sm,
            }}
          >
            <Text style={[typography.micro, { color: item.foreground }]}>
              {item.label}
            </Text>
            <Text style={[typography.caption, { color: item.foreground }]}>
              {item.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
