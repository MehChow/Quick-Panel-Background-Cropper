import { NativeSurfaceHost, useAppTheme } from "@/theme";
import { Row as ComposeRow } from "@expo/ui/jetpack-compose";
import { fillMaxWidth, testID as testIDModifier } from "@expo/ui/jetpack-compose/modifiers";
import { useWindowDimensions, View } from "react-native";
import { ActionButtonPressable } from "./ActionButtonPressable";
import { resolveActionVisuals } from "./action-styles";
import { renderComposeActionNode } from "./compose-action-node.android";
import { shouldCompactActionPadding } from "./layout-metrics";
import { useIsInsideNativeOverlay } from "./NativeOverlayContext";
import type {
  FooterActionConfig,
  PairedActionFooterProps,
} from "./PairedActionFooter";

export type {
  FooterActionConfig,
  PairedActionFooterProps,
} from "./PairedActionFooter";

function canUseComposeAction(
  action: FooterActionConfig,
  fallbackVariant: "primary" | "secondary",
): boolean {
  const variant = action.variant ?? fallbackVariant;
  return Boolean(
    variant !== "destructive" &&
      !action.busy &&
      !action.focused &&
      !action.pressed &&
      !action.selected &&
      !action.error,
  );
}

export function PairedActionFooter({
  gap,
  primaryAction,
  primaryFlex = 1,
  secondaryAction,
  secondaryFlex = 1,
  size = "compact",
  style,
  testID,
}: PairedActionFooterProps) {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const insideNativeOverlay = useIsInsideNativeOverlay();
  const resolvedGap = gap ?? theme.spacing.compact;

  const isShortSingleLinePair =
    !shouldCompactActionPadding(width) &&
    secondaryFlex === 1 &&
    primaryFlex === 1 &&
    secondaryAction.label.length <= 12 &&
    primaryAction.label.length <= 12;

  const useCompose =
    !insideNativeOverlay &&
    !style &&
    isShortSingleLinePair &&
    canUseComposeAction(secondaryAction, "secondary") &&
    canUseComposeAction(primaryAction, "primary");

  if (!useCompose) {
    return (
      <View
        style={[
          {
            alignItems: "stretch",
            flexDirection: "row",
            gap: resolvedGap,
            width: "100%",
          },
          style,
        ]}
        testID={testID}
      >
        <ActionButtonPressable
          {...secondaryAction}
          fullWidth
          size={size}
          style={{ flex: secondaryFlex }}
          variant={secondaryAction.variant ?? "secondary"}
        />
        <ActionButtonPressable
          {...primaryAction}
          fullWidth
          size={size}
          style={{ flex: primaryFlex }}
          variant={primaryAction.variant ?? "primary"}
        />
      </View>
    );
  }

  const compactPadding = shouldCompactActionPadding(width);
  const rowHeight =
    size === "large" ? theme.touch.actionHeight : theme.touch.controlHeight;
  const secondaryVariant = secondaryAction.variant === "primary" ? "primary" : "secondary";
  const primaryVariant = primaryAction.variant === "secondary" ? "secondary" : "primary";

  return (
    <NativeSurfaceHost
      matchContents={{ vertical: true }}
      style={{ minHeight: rowHeight, width: "100%" }}
    >
      <ComposeRow
        horizontalArrangement={{ spacedBy: resolvedGap }}
        modifiers={[fillMaxWidth(), ...(testID ? [testIDModifier(testID)] : [])]}
        verticalAlignment="center"
      >
        {renderComposeActionNode({
          disabled: secondaryAction.disabled,
          label: secondaryAction.label,
          layout: "weight",
          onPress: secondaryAction.onPress,
          testID: secondaryAction.testID,
          theme,
          variant: secondaryVariant,
          visuals: resolveActionVisuals(
            theme,
            secondaryVariant,
            size,
            { disabled: secondaryAction.disabled },
            compactPadding,
          ),
        })}
        {renderComposeActionNode({
          disabled: primaryAction.disabled,
          label: primaryAction.label,
          layout: "weight",
          onPress: primaryAction.onPress,
          testID: primaryAction.testID,
          theme,
          variant: primaryVariant,
          visuals: resolveActionVisuals(
            theme,
            primaryVariant,
            size,
            { disabled: primaryAction.disabled },
            compactPadding,
          ),
        })}
      </ComposeRow>
    </NativeSurfaceHost>
  );
}
