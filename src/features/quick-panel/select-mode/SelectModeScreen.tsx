import { ActionButton, AppText, IconAction, QuietToolbar, ScreenShell } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { markHelpSeen } from "../store/preferences-storage";
import { ModeHelpSheet } from "./ModeHelpSheet";
import { TargetCarousel } from "./TargetCarousel";
import { pages } from "./targets";
import { useTargetSelection } from "./useTargetSelection";

export function SelectModeScreen() {
  const { t } = useTranslation();
  const { colors, spacing } = useAppTheme();
  const { target, saved, move, carousel, proceed, back } = useTargetSelection();
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const tone = saved ? "highlight" : "muted";
  const openHelp = () => {
    markHelpSeen("select-mode");
    setIsHelpOpen(true);
  };

  return (
    <ScreenShell
      horizontalInset={0}
      contentGap={spacing.md}
      testID="target-selection"
      header={
        <View style={{ paddingHorizontal: spacing.page, gap: spacing.comfortable }}>
          <QuietToolbar
            backAccessibilityLabel={t("advancedCalibration.back")}
            helpLabel={t("mode.help")}
            onBack={back}
            onHelp={openHelp}
          />
          <View style={{ gap: spacing.sm }}>
            <AppText align="center" variant="hero">{t("mode.title")}</AppText>
            <AppText align="center" tone="secondary">{t("mode.subtitle")}</AppText>
          </View>
        </View>
      }
      footerTestID="select-mode-footer"
      footer={
        <View style={{ paddingHorizontal: spacing.page, gap: spacing.md }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.comfortable }}>
            <IconAction
              accessibilityLabel={t("mode.previous")}
              icon="chevron-left"
              tone="secondary"
              onPress={() => move(-1)}
            />
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.compact }}>
              {pages.map((page) => {
                const active = target === page;
                const size = active ? 9 : 7;
                return (
                  <View
                    key={page}
                    testID={`dot-${page}`}
                    accessibilityState={{ selected: active }}
                    style={{
                      width: size, height: size, borderRadius: size,
                      backgroundColor: active ? colors.highlight : colors.muted,
                      opacity: active ? 1 : 0.6,
                    }}
                  />
                );
              })}
            </View>
            <IconAction
              accessibilityLabel={t("mode.next")}
              icon="chevron-right"
              tone="secondary"
              onPress={() => move(1)}
            />
          </View>
          <ActionButton fullWidth label={t("mode.continue")} onPress={proceed} trailingIcon="arrow-right" />
        </View>
      }
    >
      <TargetCarousel target={target} {...carousel} />
      <View style={{ alignItems: "center", gap: spacing.sm, paddingHorizontal: spacing.page }}>
        <AppText align="center" variant="subhead" style={{ fontWeight: "700" }}>
          {t(`mode.${target}`)}
        </AppText>
        <View style={{ flexDirection: "row", gap: 6, alignItems: "center", minHeight: 24 }}>
          <Lucide name={saved ? "circle-check" : "sliders-horizontal"} size={15} color={colors[tone]} />
          <AppText tone={tone} variant="caption">{t(saved ? "mode.saved" : "mode.setup")}</AppText>
        </View>
      </View>
      {isHelpOpen && <ModeHelpSheet onClose={() => setIsHelpOpen(false)} />}
    </ScreenShell>
  );
}
