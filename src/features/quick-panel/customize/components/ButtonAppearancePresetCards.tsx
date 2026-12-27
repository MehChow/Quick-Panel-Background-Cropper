import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useTranslation } from "react-i18next";
import { Pressable, useWindowDimensions, View } from "react-native";
import {
  getButtonIdentifierBackgroundColor,
  type ButtonIdentifierBackgroundTheme,
} from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import { ButtonAppearanceSwatch } from "./ButtonAppearanceSwatch";

interface ButtonAppearancePresetCardsProps {
  contentMode: ButtonIdentifierContentMode;
  onSelect: (theme: ButtonIdentifierBackgroundTheme) => void;
  selectedPreset: ButtonIdentifierBackgroundTheme | null;
}

const presets: {
  key: ButtonIdentifierBackgroundTheme;
  labelKey: string;
}[] = [
  { key: "light", labelKey: "customize.buttonIdentifierBackgroundLight" },
  { key: "dark", labelKey: "customize.buttonIdentifierBackgroundDark" },
];

export function ButtonAppearancePresetCards({
  contentMode,
  onSelect,
  selectedPreset,
}: ButtonAppearancePresetCardsProps) {
  const { t } = useTranslation();
  const { colors, radii } = useAppTheme();
  const { width } = useWindowDimensions();
  const compact = width < 360;
  const heading = t(
    contentMode === "icon"
      ? "customize.appearancePartCircle"
      : "customize.appearanceCircleAndLabel",
  );

  return (
    <View style={{ gap: 10, width: "100%" }}>
      <AppText tone="ink" variant="bodyStrong">
        {heading}
      </AppText>
      <View style={{ flexDirection: "row", gap: 12, width: "100%" }}>
        {presets.map((preset) => {
          const selected = selectedPreset === preset.key;
          const label = t(preset.labelKey);
          return (
            <Pressable
              key={preset.key}
              accessibilityLabel={`${heading}: ${label}`}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onSelect(preset.key)}
              testID={`appearance-preset-${preset.key}`}
              style={({ pressed }) => ({
                alignItems: "center",
                backgroundColor: pressed
                  ? colors.surfacePressed
                  : selected
                    ? colors.surfaceActive
                    : colors.surfaceElevated,
                borderColor: selected
                  ? colors.highlight
                  : colors.configurationBorder,
                borderRadius: radii.action,
                borderWidth: 1,
                flex: 1,
                flexDirection: "row",
                gap: compact ? 6 : 10,
                minHeight: 48,
                paddingLeft: compact ? 8 : 16,
                paddingRight: compact ? 6 : 12,
              })}
            >
              <ButtonAppearanceSwatch
                color={getButtonIdentifierBackgroundColor(preset.key)}
                size={20}
              />
              <AppText
                numberOfLines={1}
                style={{ flex: 1 }}
                tone={selected ? "highlight" : "ink"}
                variant="bodyStrong"
              >
                {label}
              </AppText>
              <View
                style={{
                  alignItems: "center",
                  height: 24,
                  justifyContent: "center",
                  width: 24,
                }}
              >
                {selected ? (
                  <Lucide color={colors.highlight} name="check" size={18} />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
