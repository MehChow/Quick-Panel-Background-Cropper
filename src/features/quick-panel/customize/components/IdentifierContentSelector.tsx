import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { Pressable, useWindowDimensions, View } from "react-native";
import {
  buttonIdentifierContentModes,
  type ButtonIdentifierContentMode,
} from "../../model/button-identifier-content";
import { IdentifierModeSymbol } from "./IdentifierModeSymbol";
import { getInlineIconLabelStyle } from "./inline-icon-label-alignment";

interface IdentifierContentSelectorProps {
  mode: ButtonIdentifierContentMode;
  onChange: (mode: ButtonIdentifierContentMode) => void;
}

export function IdentifierContentSelector({
  mode,
  onChange,
}: IdentifierContentSelectorProps) {
  const { t } = useTranslation();
  const { colors, isDark, radii } = useAppTheme();
  const { width } = useWindowDimensions();
  const isNarrow = width < 360;
  const title = t("customize.buttonIdentifierContentTitle");
  const activeBorderColor = `${colors.highlight}${isDark ? "88" : "80"}`;

  return (
    <View style={{ gap: 6 }}>
      <AppText
        numberOfLines={1}
        tone="muted"
        variant="micro"
        style={{ fontSize: 12, fontWeight: "600", lineHeight: 16 }}
      >
        {title}
      </AppText>
      <View
        accessibilityLabel={title}
        accessibilityRole="radiogroup"
        testID="button-identifier-content-row"
        style={{
          alignItems: "stretch",
          flexDirection: "row",
          gap: 8,
          height: 48,
        }}
      >
        {buttonIdentifierContentModes.map((option) => {
          const selected = mode === option;
          const suffix =
            option === "both" ? "Both" : option === "icon" ? "Icon" : "None";
          const color = selected ? colors.highlight : colors.secondary;
          const optionLabel = t(`customize.buttonIdentifierContent${suffix}`);
          return (
            <Pressable
              key={option}
              accessibilityLabel={t(
                `customize.buttonIdentifierContent${suffix}Accessibility`,
              )}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => onChange(option)}
              testID={`button-content-${option}`}
              style={({ pressed }) => ({
                alignItems: "center",
                backgroundColor: selected
                  ? colors.surfaceActive
                  : pressed
                    ? colors.surfacePressed
                    : colors.surface,
                borderColor: selected ? activeBorderColor : colors.border,
                borderRadius: radii.action,
                borderWidth: selected ? 1.25 : 1,
                flex: 1,
                flexDirection: "row",
                gap: isNarrow ? 4 : 6,
                height: 48,
                justifyContent: "center",
                paddingHorizontal: isNarrow ? 4 : 6,
              })}
            >
              <IdentifierModeSymbol
                color={color}
                compact
                mode={option}
                testID={`button-content-${option}-icon`}
              />
              <AppText
                adjustsFontSizeToFit
                align="center"
                minimumFontScale={0.85}
                numberOfLines={1}
                tone={selected ? "highlight" : "secondary"}
                variant="caption"
                style={[
                  {
                    flexShrink: 1,
                    fontWeight: selected ? "600" : "500",
                    lineHeight: 18,
                  },
                  getInlineIconLabelStyle(optionLabel),
                ]}
              >
                {optionLabel}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
