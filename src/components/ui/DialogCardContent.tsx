import { useAppTheme } from "@/theme";
import { Lucide, type LucideIconName } from "@react-native-vector-icons/lucide";
import type { ReactNode } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { AppText } from "./AppText";
import { resolveDialogWidth } from "./layout-metrics";

export type DialogTone = "neutral" | "highlight" | "error" | "success";

export interface DialogCardContentProps {
  actions?: ReactNode;
  badge?: string;
  body?: string;
  children?: ReactNode;
  icon?: LucideIconName;
  showIcon?: boolean;
  testID?: string;
  title: string;
  tone?: DialogTone;
}

const defaultIcons: Record<DialogTone, LucideIconName> = {
  error: "circle-alert",
  highlight: "sparkles",
  neutral: "info",
  success: "circle-check",
};

export function DialogCardContent({
  actions,
  badge,
  body,
  children,
  icon,
  showIcon = true,
  testID,
  title,
  tone = "neutral",
}: DialogCardContentProps) {
  const theme = useAppTheme();
  const { height, width } = useWindowDimensions();
  const { colors, radii, spacing } = theme;
  const iconColor = tone === "neutral" ? colors.secondary : colors[tone];
  const dialogWidth = resolveDialogWidth(width, theme);

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderRadius: radii.sheet,
        borderWidth: 1,
        gap: spacing.comfortable,
        padding: spacing.page,
        width: dialogWidth,
      }}
      testID={testID}
    >
      <View style={{ gap: spacing.sm }}>
        <View style={{ alignItems: "center", flexDirection: "row", gap: spacing.sm }}>
          {showIcon ? (
            <Lucide color={iconColor} name={icon ?? defaultIcons[tone]} size={20} />
          ) : null}
          <AppText style={{ flex: 1 }} tone="ink" variant="title">
            {title}
          </AppText>
          {badge ? (
            <View
              style={{
                alignItems: "center",
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                borderRadius: radii.full,
                borderWidth: 1,
                height: 26,
                justifyContent: "center",
                paddingHorizontal: 10,
              }}
            >
              <AppText tabularNums tone="highlight" variant="micro">
                {badge}
              </AppText>
            </View>
          ) : null}
        </View>
        {body ? (
          <AppText tone="secondary" variant="body">
            {body}
          </AppText>
        ) : null}
      </View>

      {children ? (
        <ScrollView
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
          style={{ maxHeight: Math.max(120, Math.round(height * 0.42)) }}
        >
          <View style={{ gap: 10 }}>{children}</View>
        </ScrollView>
      ) : null}

      {actions ? <View style={{ width: "100%" }}>{actions}</View> : null}
    </View>
  );
}
