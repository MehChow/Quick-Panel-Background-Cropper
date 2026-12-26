import { useAppTheme } from "@/theme";
import { View, type ViewStyle } from "react-native";
import { ActionButton } from "./ActionButton";
import type { ActionButtonSize, ActionButtonVariant } from "./action-styles";

export interface FooterActionConfig {
  accessibilityHint?: string;
  accessibilityLabel?: string;
  busy?: boolean;
  disabled?: boolean;
  error?: boolean;
  focused?: boolean;
  label: string;
  onPress?: () => void;
  pressed?: boolean;
  selected?: boolean;
  testID?: string;
  variant?: ActionButtonVariant;
}

export interface PairedActionFooterProps {
  gap?: number;
  primaryAction: FooterActionConfig;
  primaryFlex?: number;
  secondaryAction: FooterActionConfig;
  secondaryFlex?: number;
  size?: ActionButtonSize;
  style?: ViewStyle;
  testID?: string;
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
  const { spacing } = useAppTheme();

  return (
    <View
      style={[
        {
          alignItems: "stretch",
          flexDirection: "row",
          gap: gap ?? spacing.compact,
          width: "100%",
        },
        style,
      ]}
      testID={testID}
    >
      <ActionButton
        {...secondaryAction}
        fullWidth
        size={size}
        style={{ flex: secondaryFlex }}
        variant={secondaryAction.variant ?? "secondary"}
      />
      <ActionButton
        {...primaryAction}
        fullWidth
        size={size}
        style={{ flex: primaryFlex }}
        variant={primaryAction.variant ?? "primary"}
      />
    </View>
  );
}
