import { ActionButton, AppBottomSheet, AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import { QuickPanelCard } from "./QuickPanelCard";
import { helpOrder } from "./targets";

interface ModeHelpSheetProps {
  onClose: () => void;
}

export function ModeHelpSheet({ onClose }: ModeHelpSheetProps) {
  const { t } = useTranslation();
  const { colors, radii, spacing } = useAppTheme();
  const { width } = useWindowDimensions();
  const compact = width < 380;

  return (
    <AppBottomSheet
      visible
      title={t("mode.helpTitle")}
      body={t("mode.helpSubtitle")}
      testID="target-help"
      onDismiss={onClose}
      footer={<ActionButton fullWidth label={t("mode.gotIt")} onPress={onClose} />}
    >
      <View style={{
        backgroundColor: colors.surfaceElevated, borderColor: colors.border,
        borderWidth: 1, borderRadius: radii.action, overflow: "hidden",
      }}>
        {helpOrder.map((target, index) => (
          <View
            key={target}
            style={{
              flexDirection: "row", alignItems: "center", gap: compact ? 8 : 14,
              paddingHorizontal: compact ? spacing.sm : spacing.md,
              paddingVertical: spacing.compact,
              borderTopColor: colors.border, borderTopWidth: index ? 1 : 0,
            }}
          >
            <QuickPanelCard size="mini" target={target} />
            <View style={{ flex: 1, gap: spacing.xs }}>
              <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: spacing.sm }}>
                <AppText variant="bodyStrong">{t(`mode.${target}`)}</AppText>
                {target === "controls" && (
                  <AppText
                    variant="micro"
                    tone="highlight"
                    style={{
                      backgroundColor: colors.surfaceActive, borderRadius: radii.small,
                      paddingHorizontal: spacing.sm, paddingVertical: 2,
                    }}
                  >
                    {t("mode.recommended")}
                  </AppText>
                )}
              </View>
              <AppText
                adjustsFontSizeToFit
                numberOfLines={1}
                tone="secondary"
                variant="caption"
                style={{ fontWeight: "400" }}
              >
                {t(`mode.summary.${target}`)}
              </AppText>
            </View>
          </View>
        ))}
      </View>
      <AppText variant="caption" tone="muted">{t("mode.note")}</AppText>
    </AppBottomSheet>
  );
}
