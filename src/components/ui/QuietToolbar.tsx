import { useAppTheme } from "@/theme";
import { useState, type ReactNode } from "react";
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
  prominentTitle?: boolean;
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
  prominentTitle = false,
  trailing,
}: QuietToolbarProps) {
  const { touch } = useAppTheme();
  const [trailingWidth, setTrailingWidth] = useState(0);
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
      <View style={{ alignItems: "flex-start", minWidth: Math.max(touch.minTarget, trailingWidth) }}>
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
        <View style={{ alignItems: "center", flex: 1, gap: 2 }}>
          {title ? (
            <AppText align="center" numberOfLines={2} tone={prominentTitle ? "ink" : "highlight"} variant={prominentTitle ? "subhead" : "bodyStrong"}>
              {title}
            </AppText>
          ) : null}
          {subtitle ? (
            <AppText align="center" numberOfLines={2} tone="muted" variant={prominentTitle ? "caption" : "micro"}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
      ) : null}

      <View
        style={{ alignItems: "flex-end", minWidth: touch.minTarget }}
        onLayout={hasCenter ? (event) => setTrailingWidth(event.nativeEvent.layout.width) : undefined}
      >
        {trailing ??
          (onHelp ? (
            <IconAction
              accessibilityLabel={helpAccessibilityLabel ?? helpLabel ?? "Help"}
              icon="message-circle-question-mark"
              iconSize={18}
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
