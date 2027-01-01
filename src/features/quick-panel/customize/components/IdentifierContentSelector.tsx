import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Fragment } from "react";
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
  const { colors, radii } = useAppTheme();
  const { width } = useWindowDimensions();
  const stackOptions = width < 360;
  const title = t("customize.buttonIdentifierContentTitle");

  return (
    <View style={{ gap: 6 }}>
      <AppText
        tone="secondary"
        variant="bodyStrong"
        style={{ fontSize: 14, lineHeight: 20 }}
      >
        {title}
      </AppText>
      <View
        accessibilityLabel={title}
        accessibilityRole="radiogroup"
        testID="button-identifier-content-row"
        style={{
          alignItems: "stretch",
          backgroundColor: colors.surface,
          borderColor: colors.configurationBorder,
          borderRadius: radii.action,
          borderWidth: 1,
          flexDirection: "row",
          minHeight: 48,
          overflow: "hidden",
        }}
      >
        {buttonIdentifierContentModes.map((option, index) => {
          const selected = mode === option;
          const prevOption =
            index > 0 ? buttonIdentifierContentModes[index - 1] : undefined;
          const dividerTouchesSelected = prevOption === mode || selected;
          const suffix =
            option === "both" ? "Both" : option === "icon" ? "Icon" : "None";
          const color = selected ? colors.highlight : colors.secondary;
          const optionLabel = t(`customize.buttonIdentifierContent${suffix}`);
          return (
            <Fragment key={option}>
              {index > 0 ? (
                <View
                  testID={`button-content-divider-${index}`}
                  style={{
                    alignSelf: "stretch",
                    backgroundColor: dividerTouchesSelected
                      ? colors.borderStrong
                      : colors.border,
                    width: 1,
                  }}
                />
              ) : null}
              <Pressable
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
                      : "transparent",
                  flex: 1,
                  flexDirection: stackOptions ? "column" : "row",
                  gap: stackOptions ? 2 : 6,
                  justifyContent: "center",
                  minHeight: stackOptions ? 48 : 46,
                  paddingHorizontal: 4,
                  paddingVertical: stackOptions ? 4 : 0,
                })}
              >
                <IdentifierModeSymbol
                  color={color}
                  mode={option}
                  testID={`button-content-${option}-icon`}
                />
                <AppText
                  align="center"
                  numberOfLines={1}
                  tone={selected ? "highlight" : "secondary"}
                  variant="caption"
                  style={[
                    { fontWeight: selected ? "600" : "500" },
                    !stackOptions && getInlineIconLabelStyle(optionLabel),
                  ]}
                >
                  {optionLabel}
                </AppText>
              </Pressable>
            </Fragment>
          );
        })}
      </View>
    </View>
  );
}
