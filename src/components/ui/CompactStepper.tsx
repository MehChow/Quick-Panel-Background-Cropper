import { useAppTheme } from "@/theme";
import { useState } from "react";
import { Pressable, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { AppText } from "./AppText";

export interface CompactStepperProps {
  decrementAccessibilityLabel: string;
  decrementTestID?: string;
  incrementAccessibilityLabel: string;
  incrementTestID?: string;
  max?: number;
  min?: number;
  onChange: (value: number) => void;
  testID?: string;
  value: number;
  valueTestID?: string;
}

const CIRCLE_SIZE = 34;
const DISABLED_OPACITY = 0.4;

export function CompactStepper({
  decrementAccessibilityLabel,
  decrementTestID,
  incrementAccessibilityLabel,
  incrementTestID,
  max = 8,
  min = 1,
  onChange,
  testID,
  value,
  valueTestID,
}: CompactStepperProps) {
  const { colors, states, touch, typography } = useAppTheme();
  const clamped = Math.max(min, Math.min(max, Math.round(value)));
  const shared = {
    focusRingColor: states.focusRingColor,
    focusRingWidth: states.focusRingWidth,
    glyphColor: colors.highlight,
    pressedBg: colors.surfacePressed,
    surfaceBg: colors.surfaceActive,
    targetSize: touch.minTarget,
  };

  return (
    <View
      style={{
        alignItems: "center",
        flexDirection: "row",
        height: touch.controlHeight,
        justifyContent: "space-between",
        width: "100%",
      }}
      testID={testID}
    >
      <StepperCircleButton
        {...shared}
        accessibilityLabel={decrementAccessibilityLabel}
        disabled={clamped <= min}
        kind="minus"
        onPress={() => onChange(Math.max(min, clamped - 1))}
        testID={decrementTestID}
      />
      <AppText
        align="center"
        style={{
          flex: 1,
          fontSize: typography.subhead.fontSize,
          fontWeight: "700",
          lineHeight: 26,
        }}
        tabularNums
        testID={valueTestID}
        tone="ink"
      >
        {String(clamped)}
      </AppText>
      <StepperCircleButton
        {...shared}
        accessibilityLabel={incrementAccessibilityLabel}
        disabled={clamped >= max}
        kind="plus"
        onPress={() => onChange(Math.min(max, clamped + 1))}
        testID={incrementTestID}
      />
    </View>
  );
}

interface StepperCircleButtonProps {
  accessibilityLabel: string;
  disabled: boolean;
  focusRingColor: string;
  focusRingWidth: number;
  glyphColor: string;
  kind: "minus" | "plus";
  onPress: () => void;
  pressedBg: string;
  surfaceBg: string;
  targetSize: number;
  testID?: string;
}

function StepperCircleButton(props: StepperCircleButtonProps) {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled: props.disabled }}
      disabled={props.disabled}
      onBlur={() => setFocused(false)}
      onFocus={() => setFocused(true)}
      onPress={props.onPress}
      style={{
        alignItems: "center",
        height: props.targetSize,
        justifyContent: "center",
        opacity: props.disabled ? DISABLED_OPACITY : 1,
        width: props.targetSize,
      }}
      testID={props.testID}
    >
      {({ pressed }) => (
        <View
          style={{
            alignItems: "center",
            backgroundColor: pressed && !props.disabled ? props.pressedBg : props.surfaceBg,
            borderColor: focused && !props.disabled ? props.focusRingColor : "transparent",
            borderRadius: CIRCLE_SIZE / 2,
            borderWidth: focused && !props.disabled ? props.focusRingWidth : 0,
            height: CIRCLE_SIZE,
            justifyContent: "center",
            width: CIRCLE_SIZE,
          }}
        >
          <Svg height={12} viewBox="0 0 12 12" width={12}>
            <Path
              d={props.kind === "minus" ? "M0 6L12 6" : "M0 6L12 6M6 0L6 12"}
              stroke={props.glyphColor}
              strokeLinecap="round"
              strokeWidth={1.8}
            />
          </Svg>
        </View>
      )}
    </Pressable>
  );
}
