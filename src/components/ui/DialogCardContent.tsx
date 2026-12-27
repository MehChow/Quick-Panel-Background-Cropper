import { type QpbcTheme, useAppTheme } from "@/theme";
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

function resolveToneStyle(theme: QpbcTheme, tone: DialogTone) {
  const { colors } = theme;
  const map = {
    error: { borderColor: "transparent", borderWidth: 0, defaultIcon: "circle-alert" as LucideIconName, iconBg: colors.errorSurface, iconColor: colors.error },
    highlight: { borderColor: "transparent", borderWidth: 0, defaultIcon: "sparkles" as LucideIconName, iconBg: colors.surfaceActive, iconColor: colors.highlight },
    neutral: { borderColor: colors.border, borderWidth: 1, defaultIcon: "info" as LucideIconName, iconBg: colors.surfaceElevated, iconColor: colors.secondary },
    success: { borderColor: "transparent", borderWidth: 0, defaultIcon: "circle-check" as LucideIconName, iconBg: colors.successSurface, iconColor: colors.success },
  };
  return map[tone];
}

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
  const toneStyle = resolveToneStyle(theme, tone);
  const dialogWidth = resolveDialogWidth(width, theme);
  const showHeaderRow = showIcon || Boolean(badge);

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
      {showHeaderRow ? (
        <View style={{ alignItems: "center", flexDirection: "row", justifyContent: "space-between" }}>
          {showIcon ? (
            <View
              style={{
                alignItems: "center",
                backgroundColor: toneStyle.iconBg,
                borderColor: toneStyle.borderColor,
                borderRadius: 12,
                borderWidth: toneStyle.borderWidth,
                height: 44,
                justifyContent: "center",
                width: 44,
              }}
            >
              <Lucide color={toneStyle.iconColor} name={icon ?? toneStyle.defaultIcon} size={20} />
            </View>
          ) : (
            <View />
          )}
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
      ) : null}

      <View style={{ gap: spacing.sm }}>
        <AppText tone="ink" variant="title">
          {title}
        </AppText>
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
