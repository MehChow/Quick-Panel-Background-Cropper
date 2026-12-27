import { AppText, PercentageSlider } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { buttonIdentifierContentModes, type ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import { getButtonIdentifierBackgroundColor, type ButtonIdentifierBackgroundTheme } from "../../model/button-identifier-color";
import { ButtonAdjustmentSlider } from "./ButtonAdjustmentSlider";
import { ButtonAdjustmentTabs } from "./ButtonAdjustmentTabs";

const fadeIn = FadeIn.duration(200);
const fadeOut = FadeOut.duration(200);

export interface ButtonCustomizeControlsProps {
  buttonIdentifierBackgroundTheme: ButtonIdentifierBackgroundTheme;
  buttonIdentifierColor: string;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  buttonPanelOpacity: number;
  hasHorizontalButtons: boolean;
  hasVerticalButtons: boolean;
  horizontalIdentifierPosition: number;
  onOpenButtonIdentifierAppearance: () => void;
  onButtonPanelOpacityChange: (value: number) => void;
  onButtonPanelOpacityCommit: (value: number) => void;
  onHorizontalIdentifierPositionChange: (value: number) => void;
  onHorizontalIdentifierPositionCommit: (value: number) => void;
  identifiers?: boolean;
  onTabChange?: (value: boolean) => void;
  onButtonIdentifierContentModeChange: (
    value: ButtonIdentifierContentMode,
  ) => void;
  onVerticalIdentifierPositionChange: (value: number) => void;
  onVerticalIdentifierPositionCommit: (value: number) => void;
  verticalIdentifierPosition: number;
}

export function getButtonIdentifierColorButtonStyle(
  pressed: boolean,
  disabled = false,
) {
  return { opacity: disabled ? 0.45 : pressed ? 0.6 : 1 };
}

export function ButtonCustomizeControls(props: ButtonCustomizeControlsProps) {
  const { t } = useTranslation();
  const { height } = useWindowDimensions();
  const { identifiers = false, onTabChange, buttonIdentifierContentMode } = props;
  // The identifier tools occupy the image actions' 48 dp row and its 10 dp gap.
  const toolHeight = (height < 720 ? 92 : 142) + (identifiers ? 58 : 0);
  return (
    <View style={{ width: "100%" }}>
      <ButtonAdjustmentTabs identifiers={identifiers} mode={buttonIdentifierContentMode}
        onChange={(value) => onTabChange?.(value)} />
      <Animated.View key={String(identifiers)} entering={fadeIn} exiting={fadeOut}
        style={{ height: toolHeight, justifyContent: "center" }}>
        {identifiers ? (
          <ScrollView contentContainerStyle={{ flexGrow: 1, gap: 8, justifyContent: "center", paddingTop: 8 }}>
            <IdentifierRow {...props} />
            <ButtonAdjustmentSlider {...props} />
          </ScrollView>
        ) : (
          <PercentageSlider label={t("customize.buttonPanelOpacity")} value={props.buttonPanelOpacity}
            onSlidingComplete={props.onButtonPanelOpacityCommit} onValueChange={props.onButtonPanelOpacityChange}
            testID="button-panel-opacity-slider" />
        )}
      </Animated.View>
    </View>
  );
}

function IdentifierRow(props: ButtonCustomizeControlsProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const disabled = props.buttonIdentifierContentMode === "none";
  const icons = { both: "scan-text", icon: "image", none: "eye-off" } as const;
  return (
    <View testID="button-identifier-content-row" style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <AppText variant="caption" style={{ flex: 1 }}>{t("customize.buttonIdentifierContentTitle")}</AppText>
      {buttonIdentifierContentModes.map((mode) => {
        const selected = props.buttonIdentifierContentMode === mode;
        const suffix = mode === "both" ? "Both" : mode === "icon" ? "Icon" : "None";
        return (
          <Pressable key={mode} accessibilityRole="radio" accessibilityState={{ selected }}
            accessibilityLabel={t(`customize.buttonIdentifierContent${suffix}Accessibility`)}
            onPress={() => props.onButtonIdentifierContentModeChange(mode)} testID={`button-content-${mode}`}
            style={{ width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center",
              backgroundColor: selected ? colors.surfaceActive : colors.surface }}>
            <Lucide color={selected ? colors.highlight : colors.muted} name={icons[mode]} size={20}
              testID={`button-content-${mode}-icon`} />
          </Pressable>
        );
      })}
      <Pressable accessibilityRole="button" disabled={disabled} accessibilityState={{ disabled }}
        accessibilityLabel={t("customize.chooseButtonIdentifierColor", { color: props.buttonIdentifierColor })}
        testID="button-identifier-color-trigger" onPress={props.onOpenButtonIdentifierAppearance}
        style={({ pressed }) => ({
          width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center",
          backgroundColor: props.buttonIdentifierColor, borderWidth: 1, borderColor: colors.borderStrong,
          ...getButtonIdentifierColorButtonStyle(pressed, disabled),
        })}>
        <Lucide name="palette" color={getButtonIdentifierBackgroundColor(props.buttonIdentifierBackgroundTheme)} size={20} />
      </Pressable>
    </View>
  );
}
