import { AppText, QuietToolbar } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import type { AdvancedTarget } from "../../../model/types";
import { calibrationSteps, type CalibrationStep } from "../advanced-steps";

interface Props {
  target: AdvancedTarget;
  step: CalibrationStep;
  panel?: string;
  onBack: () => void;
  onHelp?: () => void;
}

export function CalibrationHeader({ target, step, panel, onBack, onHelp }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const steps = calibrationSteps(target);
  const current = steps.indexOf(step) + 1;
  const total = steps.length;
  const subtitles = {
    import: "setup.importBody",
    outer: "setup.outerBody",
    controls: target === "combined" ? "advancedCalibration.combinedControlSelectionSubtitle" : "advancedCalibration.panelSelectionSubtitle",
    buttons: "advancedCalibration.buttonSelectionSubtitle",
    grid: "advancedCalibration.gridSubtitle",
    alignment: "advancedCalibration.panelSubtitle",
    confirm: "advancedCalibration.confirmSubtitle",
  };
  const prefix = target === "combined" ? "combined" : target === "buttons" ? "button" : "";
  const subtitle = prefix && (step === "grid" || step === "confirm")
    ? `advancedCalibration.${prefix}${step === "grid" ? "Grid" : "Confirm"}Subtitle`
    : subtitles[step];

  return (
    <View style={{ gap: 10 }}>
      <QuietToolbar
        testID="calibration-header"
        backAccessibilityLabel={t("advancedCalibration.back")}
        onBack={onBack}
        onHelp={onHelp}
        helpAccessibilityLabel={t("mode.help")}
        helpLabel={width < 370 ? undefined : t("mode.help")}
        title={t(`mode.${target}`)}
        subtitle={t("setup.step", { current, total })}
      />
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, now: current, max: total }}
        style={{ height: 4, borderRadius: 2, backgroundColor: colors.border, overflow: "hidden" }}
      >
        <View style={{ height: 4, width: `${100 * current / total}%`, backgroundColor: colors.highlight }} />
      </View>
      <View style={{ gap: 4, paddingTop: 8 }}>
        <AppText variant="title">{t(`setup.${step}Title`, { panel })}</AppText>
        <AppText tone="secondary" style={{ lineHeight: 20 }}>{t(subtitle, { panel })}</AppText>
      </View>
    </View>
  );
}
