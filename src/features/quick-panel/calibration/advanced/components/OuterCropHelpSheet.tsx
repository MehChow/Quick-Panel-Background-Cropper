import { ActionButton, AppBottomSheet, AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

interface Props {
  onClose: () => void;
}

export function OuterCropHelpSheet({ onClose }: Props) {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const rowWidth = Math.min(520, width - 48);
  const diagramHeight = Math.min(124, (rowWidth - 60) * 62 / 141);
  const { colors, calibration } = useAppTheme();
  return (
    <AppBottomSheet
      visible
      title={t("setup.tutorial")}
      body={t("setup.tutorialBody")}
      onDismiss={onClose}
      footer={<ActionButton fullWidth label={t("mode.gotIt")} onPress={onClose} />}
    >
      <View style={{ flexDirection: "row", alignSelf: "center", width: rowWidth, gap: 12 }}>
        {(["good", "avoid"] as const).map((example) => {
          const good = example === "good";
          const inset = good ? -1 : 5;
          return (
            <View key={example} style={{ width: (rowWidth - 12) / 2, padding: 12, gap: 10, borderRadius: 16, backgroundColor: colors.surfaceElevated }}>
              <AppText variant="bodyStrong" tone={good ? "success" : "error"}>{t(`setup.${example}`)}</AppText>
              <View style={{ height: diagramHeight, backgroundColor: colors.surface, borderRadius: 10 }}>
                <Svg viewBox="0 0 141 124" width="100%" height={diagramHeight}>
                  {[20, 64].map((y) => (
                    <Rect key={y} x={18} y={y} width={105} height={34} rx={17} fill={colors.borderStrong} />
                  ))}
                  <Rect
                    x={18 + inset} y={20 + inset} width={105 - inset * 2} height={78 - inset * 2}
                    fill="none" stroke={good ? calibration.ui.outer : colors.error} strokeWidth={2}
                    strokeDasharray={good ? undefined : "5 3"}
                  />
                  {!good && <>
                    <Circle cx={70.5} cy={59} r={11} fill={colors.errorSurface} stroke={colors.error} strokeWidth={2} />
                    <Path d="M70.5 53v7m0 4v0.5" stroke={colors.error} strokeWidth={2} strokeLinecap="round" />
                  </>}
                </Svg>
              </View>
              <AppText variant="caption" tone="secondary">{t(`setup.${example}Body`)}</AppText>
            </View>
          );
        })}
      </View>
    </AppBottomSheet>
  );
}
