import { useAppTheme } from "@/theme";
import type { ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import { AppText } from "./AppText";
import { IconAction } from "./IconAction";

export interface QuietToolbarProps {
  backAccessibilityLabel?: string;
  helpAccessibilityLabel?: string;
  helpLabel?: string;
  onBack?: () => void;
  onHelp?: () => void;
  style?: ViewStyle;
  subtitle?: string;
  testID?: string;
  title?: string;
  trailing?: ReactNode;
}

export function QuietToolbar({
  backAccessibilityLabel = "Back",
  helpAccessibilityLabel,
  helpLabel,
  onBack,
  onHelp,
  style,
  subtitle,
  testID,
  title,
  trailing,
}: QuietToolbarProps) {
  const { touch } = useAppTheme();
  const hasCenter = Boolean(title || subtitle);

  return (
    <View
      style={[
        {
          alignItems: "center",
          flexDirection: "row",
          justifyContent: "space-between",
          minHeight: touch.controlHeight,
          width: "100%",
        },
        style,
      ]}
      testID={testID}
    >
      <View style={{ alignItems: "flex-start", minWidth: touch.minTarget }}>
        {onBack ? (
          <IconAction
            accessibilityLabel={backAccessibilityLabel}
            icon="arrow-left"
            iconSize={22}
            onPress={onBack}
            testID={testID ? `${testID}-back` : undefined}
            tone="ink"
          />
        ) : null}
      </View>

      {hasCenter ? (
        <View style={{ alignItems: "center", flex: 1, gap: 2, paddingHorizontal: 8 }}>
          {title ? (
            <AppText align="center" numberOfLines={2} tone="highlight" variant="bodyStrong">
              {title}
            </AppText>
          ) : null}
          {subtitle ? (
            <AppText align="center" numberOfLines={2} tone="muted" variant="micro">
              {subtitle}
            </AppText>
          ) : null}
        </View>
      ) : null}

      <View style={{ alignItems: "flex-end", minWidth: touch.minTarget }}>
        {trailing ??
          (onHelp ? (
            <IconAction
              accessibilityLabel={helpAccessibilityLabel ?? helpLabel ?? "Help"}
              icon="message-circle-question-mark"
              iconSize={20}
              label={helpLabel}
              onPress={onHelp}
              testID={testID ? `${testID}-help` : undefined}
              tone="highlight"
            />
          ) : null)}
      </View>
    </View>
  );
}
