import { useState } from "react";
import { Text, View } from "react-native";
import type { QpbcTheme } from "../types";

interface FoundationTypographyProbeProps {
  theme: QpbcTheme;
}

interface TextMeasurement {
  height: number;
  width: number;
}

const WEIGHT_SAMPLES = [
  { label: "Inter 400 Regular", weight: "400" as const },
  { label: "Inter 500 Medium", weight: "500" as const },
  { label: "Inter 600 SemiBold", weight: "600" as const },
  { label: "Inter 700 Bold (Hero 650)", weight: "700" as const },
];

export function FoundationTypographyProbe({
  theme,
}: FoundationTypographyProbeProps) {
  const { colors, radii, spacing, typography } = theme;
  const [latinBox, setLatinBox] = useState<TextMeasurement | null>(null);
  const [cjkBox, setCjkBox] = useState<TextMeasurement | null>(null);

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
      testID="theme-reference-typography"
    >
      <Text style={[typography.section, { color: colors.ink }]}>
        03 · Inter Weights & Traditional Chinese Fallback
      </Text>

      <Text style={[typography.hero, { color: colors.ink }]}>
        Quick Panel backgrounds
      </Text>
      <Text style={[typography.caption, { color: colors.muted }]}>
        {`HERO 29/37 · design 650 → ${typography.hero.fontWeight} · family: ${typography.fontFamily.sans}`}
      </Text>

      <View style={{ gap: spacing.xs }}>
        {WEIGHT_SAMPLES.map((sample) => (
          <Text
            key={sample.weight}
            style={{
              color: colors.ink,
              fontFamily: typography.fontFamily.sans,
              fontSize: typography.body.fontSize,
              fontWeight: sample.weight,
              lineHeight: typography.body.lineHeight,
            }}
          >
            {`${sample.label} · 0123456789`}
          </Text>
        ))}
      </View>

      <View
        style={{
          backgroundColor: colors.surfaceElevated,
          borderColor: colors.border,
          borderRadius: radii.small,
          borderWidth: 1,
          gap: spacing.xs,
          padding: spacing.sm,
        }}
      >
        <Text
          onLayout={(event) => {
            const { height, width } = event.nativeEvent.layout;
            setLatinBox({ height: Math.round(height), width: Math.round(width) });
          }}
          style={[typography.body, { color: colors.ink }]}
          testID="theme-reference-latin-sample"
        >
          Create QuickStar-ready PNGs from one image.
        </Text>
        <Text
          onLayout={(event) => {
            const { height, width } = event.nativeEvent.layout;
            setCjkBox({ height: Math.round(height), width: Math.round(width) });
          }}
          style={[typography.body, { color: colors.ink }]}
          testID="theme-reference-cjk-sample"
        >
          使用一張圖片製作無縫 QuickStar 面板背景。
        </Text>
        <Text style={[typography.body, { color: colors.secondary }]}>
          Crea PNG listos para QuickStar desde una sola imagen.
        </Text>
        <Text
          style={[typography.micro, { color: colors.highlight }]}
          testID="theme-reference-font-metrics"
        >
          {`Measured Latin: ${latinBox ? `${latinBox.width}×${latinBox.height}` : "…"} · zh-TW fallback: ${cjkBox ? `${cjkBox.width}×${cjkBox.height}` : "…"}`}
        </Text>
      </View>
    </View>
  );
}
