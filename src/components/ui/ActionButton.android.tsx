import { NativeSurfaceHost, useAppTheme } from "@/theme";
import { useWindowDimensions } from "react-native";
import {
  ActionButtonPressable,
  type ActionButtonProps,
} from "./ActionButtonPressable";
import { resolveActionVisuals } from "./action-styles";
import { renderComposeActionNode } from "./compose-action-node.android";
import { shouldCompactActionPadding } from "./layout-metrics";
import { useIsInsideNativeOverlay } from "./NativeOverlayContext";

export type { ActionButtonProps } from "./ActionButtonPressable";
export type { ActionButtonSize, ActionButtonVariant } from "./action-styles";

function needsReactNativeFallback(
  props: ActionButtonProps,
  insideNativeOverlay: boolean,
): boolean {
  return Boolean(
    insideNativeOverlay ||
      props.variant === "destructive" ||
      props.trailingIcon ||
      props.busy ||
      props.focused ||
      props.pressed ||
      props.selected ||
      props.error ||
      props.style,
  );
}

export function ActionButton(props: ActionButtonProps) {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const insideNativeOverlay = useIsInsideNativeOverlay();

  if (needsReactNativeFallback(props, insideNativeOverlay)) {
    return <ActionButtonPressable {...props} />;
  }

  const {
    disabled = false,
    fullWidth = false,
    label,
    onPress,
    size = "large",
    testID,
    variant = "primary",
  } = props;
  const visuals = resolveActionVisuals(
    theme,
    variant,
    size,
    { disabled },
    shouldCompactActionPadding(width),
  );

  return (
    <NativeSurfaceHost
      matchContents={fullWidth ? { vertical: true } : true}
      style={
        fullWidth
          ? { minHeight: visuals.height, width: "100%" }
          : { minHeight: visuals.height }
      }
    >
      {renderComposeActionNode({
        disabled,
        label,
        layout: fullWidth ? "fill" : "intrinsic",
        onPress,
        testID,
        theme,
        variant: variant === "secondary" ? "secondary" : "primary",
        visuals,
      })}
    </NativeSurfaceHost>
  );
}
