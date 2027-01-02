import { ActionButton, IconAction, QuietToolbar, ScreenShell } from "@/components/ui";
import { AppHeader } from "@/features/quick-panel/shared/AppHeader";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import { quickPanelSelectors } from "@/features/quick-panel/store/selectors";
import { useAppTheme } from "@/theme";
import { type Href, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useShallow } from "zustand/react/shallow";
import { LandingExampleCard } from "./components/LandingExampleCard";
import { useLandingLayout } from "./hooks/useLandingLayout";

export function LandingScreen() {
  const { t } = useTranslation();
  const { spacing } = useAppTheme();
  const router = useRouter();
  const { goToModeSelection } = useQuickPanelStore(
    useShallow(quickPanelSelectors.landingScreen),
  );
  const { artworkWidth } = useLandingLayout();

  const openCustomize = () => {
    goToModeSelection();
    router.push("/select-mode" as Href);
  };

  const openSettings = () => {
    router.push("/settings" as Href);
  };

  return (
    <ScreenShell
      avoidKeyboard={false}
      centerContent
      contentGap={spacing.section}
      contentStyle={{ justifyContent: "space-evenly", paddingVertical: spacing.comfortable }}
      footer={
        <View style={{ alignItems: "center", width: "100%" }}>
          <ActionButton
            fullWidth
            label={t("landing.startCustomizing")}
            onPress={openCustomize}
            size="large"
            testID="landing-start-cta"
            trailingIcon="arrow-right"
            variant="primary"
          />
        </View>
      }
      footerTestID="landing-footer"
      header={
        <QuietToolbar
          testID="landing-toolbar"
          trailing={
            <IconAction
              accessibilityLabel={t("settings.openAccessibilityLabel")}
              icon="settings"
              iconSize={22}
              onPress={openSettings}
              testID="landing-settings-button"
              tone="ink"
            />
          }
        />
      }
      scrollable
      scrollTestID="landing-scroll"
      testID="landing-screen"
    >
      <AppHeader />
      <LandingExampleCard artworkWidth={artworkWidth} />
    </ScreenShell>
  );
}
