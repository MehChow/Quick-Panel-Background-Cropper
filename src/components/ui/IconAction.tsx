import { useAppTheme } from "@/theme";
import { Lucide, type LucideIconName } from "@react-native-vector-icons/lucide";
import { useState, type Ref } from "react";
import { ActivityIndicator, Pressable, View, type ViewInstance, type ViewStyle } from "react-native";
import { AppText } from "./AppText";

export type IconActionTone = "ink" | "highlight" | "secondary" | "error";
export type IconActionSurface = "ghost" | "tinted" | "elevated";

export interface IconActionProps {
  accessibilityHint?: string;
  accessibilityLabel: string;
  busy?: boolean;
  compactLabel?: boolean;
  ref?: Ref<ViewInstance>;
  disabled?: boolean;
  error?: boolean;
  focused?: boolean;
  icon: LucideIconName;
  iconSize?: number;
  label?: string;
  onPress?: () => void;
  pressed?: boolean;
  selected?: boolean;
  style?: ViewStyle;
  surface?: IconActionSurface;
  testID?: string;
  tone?: IconActionTone;
}

export function IconAction({
  accessibilityHint,
  accessibilityLabel,
  busy = false,
  compactLabel = false,
  ref,
  disabled = false,
  error = false,
  focused = false,
  icon,
  iconSize = 20,
  label,
  onPress,
  pressed: forcedPressed = false,
  selected = false,
  style,
  surface = "ghost",
  testID,
  tone = "ink",
}: IconActionProps) {
  const { colors, radii, states, touch } = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);
  const isDisabled = disabled || busy;
  const showFocusRing = (focused || isFocused) && !isDisabled;

  const resolveForeground = () => {
    if (error) return colors.error;
    if (selected) return colors.highlight;
    return colors[tone];
  };

  const resolveBackground = (isPressed: boolean) => {
    if (error) return isPressed ? colors.errorSurfacePressed : colors.errorSurface;
    if (selected) return isPressed ? colors.surfacePressed : colors.surfaceActive;
    if (isPressed && !isDisabled) return colors.surfacePressed;
    if (surface === "elevated") return colors.surfaceElevated;
    if (surface === "tinted") return colors.surfaceActive;
    return "transparent";
  };

  const resolveBorder = () => {
    if (error) return { borderColor: colors.error, borderWidth: 1 };
    if (selected) return { borderColor: colors.highlight, borderWidth: 1 };
    if (surface === "elevated") return { borderColor: colors.border, borderWidth: 1 };
    return { borderColor: "transparent", borderWidth: 0 };
  };

  const foregroundColor = resolveForeground();
  const borderStyle = resolveBorder();
  const radius = compactLabel ? radii.small : label ? radii.action : radii.full;

  return (
    <View style={[{ position: "relative" }, style]}>
      {showFocusRing ? (
        <View
          pointerEvents="none"
          style={{
            borderColor: states.focusRingColor,
            borderRadius: radius + states.focusRingOffset + states.focusRingWidth,
            borderWidth: states.focusRingWidth,
            bottom: -(states.focusRingOffset + states.focusRingWidth),
            left: -(states.focusRingOffset + states.focusRingWidth),
            position: "absolute",
            right: -(states.focusRingOffset + states.focusRingWidth),
            top: -(states.focusRingOffset + states.focusRingWidth),
          }}
          testID={testID ? `${testID}-focus-ring` : undefined}
        />
      ) : null}
      <Pressable
        ref={ref}
        accessibilityHint={accessibilityHint}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityState={{ busy, disabled: isDisabled, selected }}
        disabled={isDisabled}
        onBlur={() => setIsFocused(false)}
        onFocus={() => setIsFocused(true)}
        onPress={onPress}
        style={({ pressed }) => ({
          alignItems: "center",
          backgroundColor: resolveBackground(forcedPressed || pressed),
          borderRadius: radius,
          flexDirection: "row",
          gap: label ? 6 : 0,
          justifyContent: "center",
          minHeight: touch.minTarget,
          minWidth: touch.minTarget,
          opacity: isDisabled ? states.disabledOpacity : 1,
          paddingHorizontal: compactLabel ? 11 : label ? 8 : 0,
          ...borderStyle,
        })}
        testID={testID}
      >
        {busy ? (
          <ActivityIndicator color={foregroundColor} size="small" />
        ) : (
          <Lucide color={foregroundColor} name={icon} size={iconSize} />
        )}
        {label ? (
          <AppText
            numberOfLines={1}
            style={{ color: foregroundColor, fontWeight: "600" }}
            variant={compactLabel ? "caption" : "bodyStrong"}
          >
            {label}
          </AppText>
        ) : null}
      </Pressable>
    </View>
  );
}
