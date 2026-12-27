import { useAppTheme } from "@/theme";
import { Lucide, type LucideIconName } from "@react-native-vector-icons/lucide";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import {
  type ActionButtonSize,
  type ActionButtonVariant,
  resolveActionVisuals,
} from "./action-styles";
import { shouldCompactActionPadding } from "./layout-metrics";

export interface ActionButtonProps {
  accessibilityHint?: string;
  accessibilityLabel?: string;
  busy?: boolean;
  disabled?: boolean;
  error?: boolean;
  focused?: boolean;
  fullWidth?: boolean;
  label: string;
  onPress?: () => void;
  pressed?: boolean;
  selected?: boolean;
  size?: ActionButtonSize;
  style?: ViewStyle;
  testID?: string;
  trailingIcon?: LucideIconName;
  trailingIconPlacement?: "edge" | "inline";
  variant?: ActionButtonVariant;
}

export function ActionButtonPressable({
  accessibilityHint,
  accessibilityLabel,
  busy = false,
  disabled = false,
  error = false,
  focused = false,
  fullWidth = false,
  label,
  onPress,
  pressed: forcedPressed = false,
  selected = false,
  size = "large",
  style,
  testID,
  trailingIcon,
  trailingIconPlacement = "edge",
  variant = "primary",
}: ActionButtonProps) {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const [isFocused, setIsFocused] = useState(false);
  const isDisabled = disabled || busy;
  const compactPadding = shouldCompactActionPadding(width);
  const flags = { busy, disabled, error, focused: focused || isFocused, pressed: forcedPressed, selected };
  const baseVisuals = resolveActionVisuals(theme, variant, size, flags, compactPadding);
  const { radii, states } = theme;
  const ringOffset = states.focusRingOffset + states.focusRingWidth;
  const isInlineIcon = Boolean(trailingIcon && trailingIconPlacement === "inline");
  const labelStyle = {
    color: baseVisuals.textColor,
    fontFamily: baseVisuals.typography.fontFamily,
    fontSize: baseVisuals.typography.fontSize,
    fontWeight: baseVisuals.typography.fontWeight,
    lineHeight: baseVisuals.typography.lineHeight,
    textAlign: "center" as const,
  };

  return (
    <View style={[{ position: "relative" }, fullWidth ? { width: "100%" } : null, style]}>
      {baseVisuals.showFocusRing ? (
        <View
          pointerEvents="none"
          style={{
            borderColor: baseVisuals.focusRingColor,
            borderRadius: radii.action + ringOffset,
            borderWidth: states.focusRingWidth,
            bottom: -ringOffset,
            left: -ringOffset,
            position: "absolute",
            right: -ringOffset,
            top: -ringOffset,
          }}
          testID={testID ? `${testID}-focus-ring` : undefined}
        />
      ) : null}
      <Pressable
        accessibilityHint={accessibilityHint}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityRole="button"
        accessibilityState={{ busy, disabled: isDisabled, selected }}
        disabled={isDisabled}
        onBlur={() => setIsFocused(false)}
        onFocus={() => setIsFocused(true)}
        onPress={onPress}
        style={({ pressed }) => {
          const v = resolveActionVisuals(theme, variant, size, { ...flags, pressed: forcedPressed || pressed }, compactPadding);
          return {
            alignItems: "center",
            backgroundColor: v.backgroundColor,
            borderColor: v.borderColor,
            borderRadius: radii.action,
            borderWidth: v.borderWidth,
            flexDirection: "row",
            flexGrow: 1,
            justifyContent: "center",
            minHeight: v.height,
            opacity: v.opacity,
            paddingHorizontal: v.horizontalPadding,
            paddingVertical: 10,
            width: fullWidth ? "100%" : undefined,
          };
        }}
        testID={testID}
      >
        {busy ? (
          <ActivityIndicator color={baseVisuals.spinnerColor} size="small" testID={testID ? `${testID}-spinner` : undefined} />
        ) : isInlineIcon && trailingIcon ? (
          <View style={{ alignItems: "center", flexDirection: "row", gap: 8, justifyContent: "center" }}>
            <Text style={[labelStyle, { flexShrink: 1 }]}>{label}</Text>
            <Lucide color={baseVisuals.textColor} name={trailingIcon} size={18} />
          </View>
        ) : (
          <Text style={[labelStyle, { paddingHorizontal: trailingIcon ? 24 : 0 }]}>{label}</Text>
        )}
        {!busy && trailingIcon && !isInlineIcon ? (
          <View pointerEvents="none" style={{ alignItems: "center", bottom: 0, justifyContent: "center", position: "absolute", right: 18, top: 0 }}>
            <Lucide color={baseVisuals.textColor} name={trailingIcon} size={18} />
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}
