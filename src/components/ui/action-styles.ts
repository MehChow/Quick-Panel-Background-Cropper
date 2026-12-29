import type { QpbcTheme, TypographyRole } from "@/theme";

export type ActionButtonVariant = "primary" | "secondary" | "destructive";
export type ActionButtonSize = "large" | "compact";

export interface ActionStateFlags {
  busy?: boolean;
  disabled?: boolean;
  error?: boolean;
  focused?: boolean;
  pressed?: boolean;
  selected?: boolean;
}

export interface ResolvedActionVisuals {
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  focusRingColor: string;
  height: number;
  horizontalPadding: number;
  opacity: number;
  showFocusRing: boolean;
  spinnerColor: string;
  textColor: string;
  typography: TypographyRole;
}

export function resolveActionVisuals(
  theme: QpbcTheme,
  variant: ActionButtonVariant,
  size: ActionButtonSize,
  flags: ActionStateFlags,
  compactPadding: boolean,
): ResolvedActionVisuals {
  const { colors, states, touch, typography } = theme;
  const isDisabled = Boolean(flags.disabled || flags.busy);
  const height = size === "large" ? touch.actionHeight : touch.controlHeight;
  const basePadding = size === "large" ? 20 : 12;
  const horizontalPadding = compactPadding ? Math.min(basePadding, 8) : basePadding;
  const textStyle = size === "large"
    ? typography.action
    : {
        ...typography.bodyStrong,
        fontWeight: variant === "primary" ? ("700" as const) : ("600" as const),
      };

  if (flags.error && !isDisabled) {
    return {
      backgroundColor: flags.pressed ? colors.errorSurfacePressed : colors.errorSurface,
      borderColor: colors.error,
      borderWidth: 1,
      focusRingColor: states.focusRingColor,
      height,
      horizontalPadding,
      opacity: 1,
      showFocusRing: Boolean(flags.focused),
      spinnerColor: colors.error,
      textColor: colors.error,
      typography: textStyle,
    };
  }

  if (flags.selected && !isDisabled) {
    return {
      backgroundColor: flags.pressed ? colors.surfacePressed : colors.surfaceActive,
      borderColor: colors.highlight,
      borderWidth: 1.5,
      focusRingColor: states.focusRingColor,
      height,
      horizontalPadding,
      opacity: 1,
      showFocusRing: Boolean(flags.focused),
      spinnerColor: colors.highlight,
      textColor: colors.highlight,
      typography: textStyle,
    };
  }

  if (variant === "primary") {
    return {
      backgroundColor: flags.pressed && !isDisabled ? colors.actionPressed : colors.action,
      borderColor: "transparent",
      borderWidth: 0,
      focusRingColor: states.focusRingColor,
      height,
      horizontalPadding,
      opacity: isDisabled ? states.disabledOpacity : 1,
      showFocusRing: Boolean(flags.focused && !isDisabled),
      spinnerColor: colors.onAction,
      textColor: colors.onAction,
      typography: textStyle,
    };
  }

  if (variant === "destructive") {
    return {
      backgroundColor: flags.pressed && !isDisabled
        ? colors.errorSurfacePressed
        : colors.errorSurface,
      borderColor: isDisabled ? colors.border : colors.error,
      borderWidth: 1,
      focusRingColor: states.focusRingColor,
      height,
      horizontalPadding,
      opacity: isDisabled ? 0.72 : 1,
      showFocusRing: Boolean(flags.focused && !isDisabled),
      spinnerColor: colors.error,
      textColor: colors.error,
      typography: textStyle,
    };
  }

  return {
    backgroundColor: isDisabled
      ? colors.surface
      : flags.pressed
        ? colors.surfacePressed
        : colors.actionSecondary,
    borderColor: isDisabled
      ? colors.border
      : flags.pressed
        ? colors.borderStrong
        : colors.actionSecondaryBorder,
    borderWidth: 1,
    focusRingColor: states.focusRingColor,
    height,
    horizontalPadding,
    opacity: isDisabled ? 0.72 : 1,
    showFocusRing: Boolean(flags.focused && !isDisabled),
    spinnerColor: colors.ink,
    textColor: isDisabled ? colors.muted : colors.ink,
    typography: textStyle,
  };
}
