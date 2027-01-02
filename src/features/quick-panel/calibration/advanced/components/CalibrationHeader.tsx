import { AppText, ProgressFill, QuietToolbar } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import type { AdvancedTarget } from "../../../model/types";
import { useReducedMotionEnabled } from "../../../shared/useReducedMotionEnabled";
import { calibrationSteps, type CalibrationStep } from "../advanced-steps";

interface Props {
  target: AdvancedTarget;
  step: CalibrationStep;
  panel?: string;
  alignmentError?: string | null;
  onBack: () => void;
  onHelp?: () => void;
}

export function CalibrationHeader({ target, step, panel, alignmentError, onBack, onHelp }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const reducedMotion = useReducedMotionEnabled();
  const { width } = useWindowDimensions();
  const steps = calibrationSteps(target);
  const current = steps.indexOf(step) + 1;
  const total = steps.length;
  const subtitles = {
    import: "setup.importBody",
    outer: "setup.outerBody",
    controls: "setup.controlsBody",
    buttons: "advancedCalibration.buttonSelectionSubtitle",
    grid: "advancedCalibration.gridSubtitle",
    alignment: "advancedCalibration.panelSubtitle",
    confirm: "advancedCalibration.confirmSubtitle",
  };
  const prefix = target === "combined" ? "combined" : target === "buttons" ? "button" : "";
  const subtitle = prefix && step === "grid"
    ? `advancedCalibration.${prefix}GridSubtitle`
    : subtitles[step];
  // Keep the canvas fixed while switching between the instruction and the error.
  const alignmentLines = step === "alignment" ? (width < 360 ? 2 : 1) : undefined;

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
        <ProgressFill fraction={current / total} reducedMotion={reducedMotion} />
      </View>
      <View style={{ gap: 4, paddingTop: 8 }}>
        <AppText variant="title">{t(`setup.${step}Title`, { panel })}</AppText>
        <AppText
          accessibilityRole={alignmentError ? "alert" : undefined}
          adjustsFontSizeToFit={Boolean(alignmentLines)}
          minimumFontScale={0.85}
          numberOfLines={alignmentLines}
          style={{ lineHeight: 20, height: alignmentLines && alignmentLines * 20 }}
          tone={alignmentError ? "error" : "secondary"}
        >
          {alignmentError ?? t(subtitle, { panel })}
        </AppText>
      </View>
    </View>
  );
}
