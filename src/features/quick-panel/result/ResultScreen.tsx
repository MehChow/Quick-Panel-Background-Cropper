import { ActionButton, ScreenShell } from "@/components/ui";
import { ExportSuccessPanel } from "@/features/quick-panel/customize/components/ExportSuccessPanel";
import { GoodLockUnavailableDialog } from "@/features/quick-panel/customize/components/GoodLockUnavailableDialog";
import { useGoodLockLink } from "@/features/quick-panel/customize/useGoodLockLink";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import { quickPanelSelectors } from "@/features/quick-panel/store/selectors";
import { useAppTheme } from "@/theme";
import { Redirect, useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, Ellipse, RadialGradient, Stop } from "react-native-svg";
import { useShallow } from "zustand/react/shallow";
import { cleanupCapturedExports } from "../customize/services/export-files";

export function ResultScreen() {
  const { t } = useTranslation();
  const { isDark, spacing } = useAppTheme();
  const router = useRouter();
  const { exports, goToLanding } = useQuickPanelStore(
    useShallow(quickPanelSelectors.resultScreen),
  );
  const exportsRef = useRef(exports);

  useEffect(() => {
    if (exports.length > 0) {
      exportsRef.current = exports;
    }
  }, [exports]);

  const {
    closeGoodLockDialog,
    isGoodLockDialogOpen,
    isOpeningGoodLock,
    isOpeningSamsungStore,
    openGoodLockApp,
    openSamsungStore,
  } = useGoodLockLink();

  useEffect(
    () => () => {
      if (exportsRef.current.length > 0) {
        void cleanupCapturedExports(exportsRef.current);
      }
    },
    [],
  );

  if (exports.length === 0) {
    return <Redirect href="/" />;
  }

  const backHome = () => {
    goToLanding();
    router.dismissTo("/");
  };

  const glowStops = isDark
    ? [
        { color: "#503469", offset: "0", opacity: 0.43 },
        { color: "#3D2754", offset: "0.54", opacity: 0.17 },
        { color: "#21172D", offset: "1", opacity: 0 },
      ]
    : [
        { color: "#F9AD48", offset: "0", opacity: 0.22 },
        { color: "#FFB553", offset: "0.54", opacity: 0.11 },
        { color: "#FFC77A", offset: "1", opacity: 0 },
      ];

  return (
    <View style={{ flex: 1 }}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill} testID="result-accent-glow">
        <Svg
          height="55%"
          preserveAspectRatio="none"
          style={{ left: "-4%", position: "absolute", top: "4%", width: "108%" }}
          viewBox="0 0 420 460"
        >
          <Defs>
            <RadialGradient cx="50%" cy="50%" id="resultGlow" rx="50%" ry="50%">
              {glowStops.map((stop) => (
                <Stop
                  key={stop.offset}
                  offset={stop.offset}
                  stopColor={stop.color}
                  stopOpacity={stop.opacity}
                />
              ))}
            </RadialGradient>
          </Defs>
          <Ellipse cx={210} cy={230} fill="url(#resultGlow)" rx={210} ry={230} />
        </Svg>
      </View>

      <ScreenShell
        avoidKeyboard={false}
        centerContent={false}
        contentStyle={{ flex: 1, gap: 0, paddingBottom: 0, paddingTop: 0 }}
        footer={
          <View style={{ gap: spacing.compact, width: "100%" }}>
            <ActionButton
              busy={isOpeningGoodLock}
              disabled={isOpeningGoodLock}
              fullWidth
              label={
                isOpeningGoodLock
                  ? t("export.openingGoodLock")
                  : t("export.openGoodLock")
              }
              onPress={() => {
                void openGoodLockApp();
              }}
              size="large"
              testID="result-open-good-lock"
              trailingIcon="external-link"
              trailingIconPlacement="inline"
              variant="primary"
            />
            <ActionButton
              fullWidth
              label={t("export.backHome")}
              onPress={backHome}
              size="large"
              testID="result-back-home"
              variant="secondary"
            />
          </View>
        }
        footerTestID="result-footer"
        scrollable={false}
        testID="result-screen"
      >
        <ExportSuccessPanel exports={exports} />
      </ScreenShell>

      <GoodLockUnavailableDialog
        isOpeningSamsungStore={isOpeningSamsungStore}
        onClose={closeGoodLockDialog}
        onOpenSamsungStore={openSamsungStore}
        open={isGoodLockDialogOpen}
      />
    </View>
  );
}
