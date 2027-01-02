import type { QpbcTheme } from "@/theme";
import {
  Button as ComposeButton,
  OutlinedButton,
  Shape,
  Text as ComposeText,
} from "@expo/ui/jetpack-compose";
import {
  defaultMinSize,
  fillMaxWidth,
  height,
  testID as testIDModifier,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import type { ResolvedActionVisuals } from "./action-styles";

export interface ComposeActionNodeParams {
  disabled?: boolean;
  layout: "fill" | "weight" | "intrinsic";
  label: string;
  onPress?: () => void;
  testID?: string;
  theme: QpbcTheme;
  variant: "primary" | "secondary";
  visuals: ResolvedActionVisuals;
}

export function renderComposeActionNode({
  disabled = false,
  label,
  layout,
  onPress,
  testID,
  theme,
  variant,
  visuals,
}: ComposeActionNodeParams) {
  const { colors, radii } = theme;
  const shape = Shape.RoundedCorner({
    cornerRadii: {
      bottomEnd: radii.action,
      bottomStart: radii.action,
      topEnd: radii.action,
      topStart: radii.action,
    },
  });
  const modifiers = [
    ...(layout === "fill" ? [fillMaxWidth()] : []),
    ...(layout === "weight" ? [weight(1), height(visuals.height)] : []),
    ...(layout !== "weight" ? [defaultMinSize({ minHeight: visuals.height })] : []),
    ...(testID ? [testIDModifier(testID)] : []),
  ];
  const contentPadding = {
    bottom: 10,
    end: visuals.horizontalPadding,
    start: visuals.horizontalPadding,
    top: 10,
  };
  const labelNode = (
    <ComposeText
      color={visuals.textColor}
      style={{
        fontFamily: visuals.typography.fontFamily,
        fontSize: visuals.typography.fontSize,
        fontWeight: visuals.typography.fontWeight === "700" ? "700" : "600",
        lineHeight: visuals.typography.lineHeight,
        textAlign: "center",
      }}
    >
      {label}
    </ComposeText>
  );

  if (variant === "secondary") {
    return (
      <OutlinedButton
        colors={{
          containerColor: colors.actionSecondary,
          contentColor: colors.ink,
          disabledContainerColor: colors.surface,
          disabledContentColor: colors.muted,
        }}
        contentPadding={contentPadding}
        enabled={!disabled}
        modifiers={modifiers}
        onClick={onPress}
        shape={shape}
      >
        {labelNode}
      </OutlinedButton>
    );
  }

  return (
    <ComposeButton
      colors={{
        containerColor: colors.action,
        contentColor: colors.onAction,
        disabledContainerColor: `${colors.action}73`,
        disabledContentColor: `${colors.onAction}73`,
      }}
      contentPadding={contentPadding}
      enabled={!disabled}
      modifiers={modifiers}
      onClick={onPress}
      shape={shape}
    >
      {labelNode}
    </ComposeButton>
  );
}
