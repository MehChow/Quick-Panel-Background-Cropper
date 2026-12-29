import { ActionButton, ScreenShell } from "@/components/ui";
import { AppHeader } from "@/features/quick-panel/shared/AppHeader";
import BuildVersion from "@/features/quick-panel/shared/BuildVersion";
import { shouldShowBuildVersion } from "@/features/quick-panel/shared/buildFlags";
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
  const shouldShowVersion = !__DEV__ && shouldShowBuildVersion;
  const { goToModeSelection } = useQuickPanelStore(
    useShallow(quickPanelSelectors.landingScreen),
  );
  const { artworkWidth } = useLandingLayout();

  const openCustomize = () => {
    goToModeSelection();
    router.push("/select-mode" as Href);
  };

  return (
    <ScreenShell
      avoidKeyboard={false}
      centerContent
      contentGap={spacing.section}
      contentStyle={{ justifyContent: "space-evenly", paddingVertical: spacing.comfortable }}
      footer={
        <View style={{ alignItems: "center", gap: spacing.compact, width: "100%" }}>
          <ActionButton
            fullWidth
            label={t("landing.startCustomizing")}
            onPress={openCustomize}
            size="large"
            testID="landing-start-cta"
            trailingIcon="arrow-right"
            variant="primary"
          />
          {shouldShowVersion ? <BuildVersion /> : null}
        </View>
      }
      footerTestID="landing-footer"
      scrollable
      scrollTestID="landing-scroll"
      testID="landing-screen"
    >
      <AppHeader />
      <LandingExampleCard artworkWidth={artworkWidth} />
    </ScreenShell>
  );
}
