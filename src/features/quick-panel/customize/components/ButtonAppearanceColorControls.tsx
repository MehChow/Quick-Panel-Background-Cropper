import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, TextInput, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedProps } from "react-native-reanimated";
import ColorPicker, {
  BrightnessSlider,
  Panel3,
  useColorPickerContext,
  type ColorFormatsObject,
  type ColorPickerRef,
} from "reanimated-color-picker";
import {
  hexToHsv,
  parseHsvString,
  type ButtonIdentifierPart,
} from "../../model/button-identifier-color";
import { ButtonAppearanceSwatch } from "./ButtonAppearanceSwatch";

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

interface BrightnessReadoutProps {
  dimmed: boolean;
  initialColor: string;
}

function formatInitialBrightness(color: string): string {
  const { v } = parseHsvString(color) ?? hexToHsv(color);
  return `${Math.round(v)}%`;
}

function BrightnessReadout({ dimmed, initialColor }: BrightnessReadoutProps) {
  const { colors, typography } = useAppTheme();
  const { brightnessValue } = useColorPickerContext();
  const [initialText] = useState(() => formatInitialBrightness(initialColor));
  const animatedProps = useAnimatedProps(() => {
    const text = `${Math.round(brightnessValue.value)}%`;
    return { defaultValue: text, text };
  });

  return (
    <AnimatedTextInput
      animatedProps={animatedProps}
      defaultValue={initialText}
      editable={false}
      pointerEvents="none"
      style={{
        color: dimmed ? colors.muted : colors.highlight,
        fontFamily: typography.bodyStrong.fontFamily,
        fontSize: typography.bodyStrong.fontSize,
        fontVariant: ["tabular-nums"],
        fontWeight: typography.bodyStrong.fontWeight,
        padding: 0,
        textAlign: "right",
      }}
      testID="appearance-brightness-value"
    />
  );
}

interface ButtonAppearanceColorControlsProps {
  activeColor: string;
  colorLabel: string;
  editedPart: ButtonIdentifierPart;
  hidden?: boolean;
  initialPickerValue: string;
  isHiddenPart: boolean;
  onChange: (colors: ColorFormatsObject) => void;
  onComplete: (colors: ColorFormatsObject) => void;
  onInteractionEnd: () => void;
  onInteractionStart: () => void;
  onOpenHexEditor: () => void;
  pickerRef: React.RefObject<ColorPickerRef | null>;
}

const hiddenHintKeys: Record<ButtonIdentifierPart, string> = {
  circle: "customize.appearanceCircleHiddenHint",
  icon: "customize.appearanceIconHiddenHint",
  label: "customize.appearanceLabelHiddenHint",
};

export function ButtonAppearanceColorControls({
  activeColor,
  colorLabel,
  editedPart,
  hidden = false,
  initialPickerValue,
  isHiddenPart,
  onChange,
  onComplete,
  onInteractionEnd,
  onInteractionStart,
  onOpenHexEditor,
  pickerRef,
}: ButtonAppearanceColorControlsProps) {
  const { t } = useTranslation();
  const { colors, radii, states } = useAppTheme();
  const { width } = useWindowDimensions();
  const stacked = width < 360;

  const handleComplete = (value: ColorFormatsObject) => {
    onComplete(value);
    onInteractionEnd();
  };

  return (
    <View
      collapsable={false}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
      pointerEvents={hidden ? "none" : "auto"}
      style={hidden ? { display: "none" } : { gap: 10, width: "100%" }}
    >
      {isHiddenPart ? (
        <View
          style={{
            alignItems: "center",
            flexDirection: "row",
            gap: 6,
            justifyContent: "center",
          }}
          testID="appearance-hidden-part-cue"
        >
          <Lucide color={colors.muted} name="eye-off" size={14} />
          <AppText tone="muted" variant="caption">
            {t(hiddenHintKeys[editedPart])}
          </AppText>
        </View>
      ) : null}

      <View
        onTouchCancel={onInteractionEnd}
        onTouchEnd={onInteractionEnd}
        onTouchStart={onInteractionStart}
        style={{ opacity: isHiddenPart ? states.disabledOpacity : 1 }}
        testID="button-label-picker-gesture-region"
      >
        <ColorPicker
          ref={pickerRef}
          onChange={onChange}
          onCompleteJS={handleComplete}
          sliderThickness={10}
          thumbSize={24}
          thumbStyle={{
            backgroundColor: colors.action,
            borderColor: colors.onAction,
            borderWidth: 2,
          }}
          value={initialPickerValue}
        >
          <View
            style={{
              alignItems: "center",
              flexDirection: stacked ? "column" : "row",
              gap: 18,
              width: "100%",
            }}
          >
            <Panel3
              accessibilityLabel={t("customize.buttonIdentifierColorWheel")}
              style={{ height: 156, width: 156 }}
              thumbStyle={{
                borderColor: "#FFFFFF",
                borderWidth: 2,
              }}
            />
            <View style={{ flex: stacked ? undefined : 1, gap: 12, width: stacked ? "100%" : undefined }}>
              <View style={{ gap: 8 }}>
                <AppText tone="ink" variant="bodyStrong">
                  {colorLabel}
                </AppText>
                <Pressable
                  accessibilityLabel={`${colorLabel}, ${activeColor}`}
                  accessibilityRole="button"
                  onPress={onOpenHexEditor}
                  testID="appearance-hex-trigger"
                  style={({ pressed }) => ({
                    alignItems: "center",
                    backgroundColor: pressed
                      ? colors.surfacePressed
                      : colors.surfaceElevated,
                    borderColor: colors.borderStrong,
                    borderRadius: radii.action,
                    borderWidth: 1,
                    flexDirection: "row",
                    gap: 10,
                    minHeight: 48,
                    paddingHorizontal: 14,
                  })}
                >
                  <ButtonAppearanceSwatch color={activeColor} size={22} />
                  <AppText
                    numberOfLines={1}
                    style={{ flex: 1 }}
                    tabularNums
                    tone="ink"
                    variant="bodyStrong"
                  >
                    {activeColor}
                  </AppText>
                  <Lucide color={colors.muted} name="pencil" size={16} />
                </Pressable>
              </View>

              <View style={{ gap: 10 }}>
                <View style={{ alignItems: "center", flexDirection: "row", justifyContent: "space-between" }}>
                  <AppText tone="ink" variant="bodyStrong">
                    {t("customize.buttonIdentifierBrightness")}
                  </AppText>
                  <BrightnessReadout
                    dimmed={isHiddenPart}
                    initialColor={initialPickerValue}
                  />
                </View>
                <BrightnessSlider
                  accessibilityLabel={t("customize.buttonIdentifierBrightness")}
                  style={{ borderRadius: 5 }}
                />
              </View>
            </View>
          </View>
        </ColorPicker>
      </View>
    </View>
  );
}
