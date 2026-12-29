import { Button, Column, Switch, Text as NativeText } from "@expo/ui";
import { useState } from "react";
import { Text, View } from "react-native";
import { NativeSurfaceHost } from "../NativeSurfaceHost";
import type { QpbcTheme } from "../types";

interface FoundationNativeHostSectionProps {
  draftCount: number;
  onIncrementDraft: () => void;
  theme: QpbcTheme;
}

export function FoundationNativeHostSection({
  draftCount,
  onIncrementDraft,
  theme,
}: FoundationNativeHostSectionProps) {
  const { colors, radii, spacing, touch, typography } = theme;
  const [sampleToggle, setSampleToggle] = useState(true);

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
      testID="theme-reference-native-host"
    >
      <Text style={[typography.section, { color: colors.ink }]}>
        04 · Expo UI Host & Touch Metrics
      </Text>
      <Text style={[typography.caption, { color: colors.secondary }]}>
        {`Min target ${touch.minTarget}dp · gap ${touch.minGap}dp · compact ${touch.controlHeight}dp / large ${touch.actionHeight}dp · maxW ${touch.maxContentWidth.normal}/${touch.maxContentWidth.medium}/${touch.maxContentWidth.wide}`}
      </Text>

      <NativeSurfaceHost matchContents={{ vertical: true }} style={{ width: "100%" }}>
        <Column spacing={12}>
          <NativeText
            textStyle={{
              color: colors.ink,
              fontFamily: typography.fontFamily.sans,
              fontSize: typography.bodyStrong.fontSize,
              fontWeight: "600",
            }}
          >
            {`Expo UI Host (${theme.scheme}) · Draft #${draftCount}`}
          </NativeText>
          <Switch
            label="Follow system appearance"
            onValueChange={setSampleToggle}
            value={sampleToggle}
          />
          <Button
            label={`Keep draft active (${draftCount})`}
            onPress={onIncrementDraft}
            variant="filled"
          />
        </Column>
      </NativeSurfaceHost>
    </View>
  );
}
