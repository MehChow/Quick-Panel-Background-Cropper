import { ActionButton, AppBottomSheet, AppText } from "@/components/ui";
import { darkTheme, useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import type { AdvancedTarget, PanelFamily } from "../model/types";

interface PanelAlignmentHelpSheetProps {
  onClose: () => void;
  family?: PanelFamily;
  target?: AdvancedTarget;
}

const dotXs = [40.25, 70.5, 100.75];
const handleCorners = [[10, 67], [131, 67], [10, 101], [131, 101]] as const;

export function PanelAlignmentHelpSheet({
  onClose,
  family: requestedFamily,
  target,
}: PanelAlignmentHelpSheetProps) {
  const { t } = useTranslation();
  const { colors, radii } = useAppTheme();
  const { width } = useWindowDimensions();
  const rowWidth = Math.min(520, Math.max(272, width - 48));
  const cardWidth = Math.floor((rowWidth - 12) / 2);
  const diagramWidth = Math.max(88, cardWidth - 24);
  const diagramHeight = Math.min(124, Math.max(88, Math.round((diagramWidth * 124) / 141)));
  const family = requestedFamily ?? (target === "buttons" ? "button" : "control");
  const activeColor = family === "button"
    ? darkTheme.calibration.overlay.button
    : darkTheme.calibration.overlay.control;

  return (
    <AppBottomSheet
      body={t("advancedCalibration.panelHelpBody")}
      footer={<ActionButton fullWidth label={t("mode.gotIt")} onPress={onClose} />}
      onDismiss={onClose}
      testID="alignment-help-sheet"
      title={t("advancedCalibration.panelHelpTitle")}
      visible
    >
      <View style={{ alignSelf: "center", flexDirection: "row", gap: 12, width: rowWidth }} testID="alignment-help-examples">
        {(["good", "avoid"] as const).map((kind) => {
          const good = kind === "good";
          const pillTone = good ? colors.success : colors.error;
          return (
            <View
              key={kind}
              style={{
                alignItems: "center", backgroundColor: colors.surfaceElevated, borderColor: colors.border,
                borderRadius: radii.action, borderWidth: 1, gap: 8, padding: 12, width: cardWidth,
              }}
              testID={`alignment-help-card-${kind}`}
            >
              <View style={{
                alignItems: "center", backgroundColor: good ? colors.successSurface : colors.errorSurface,
                borderColor: pillTone, borderRadius: radii.full, borderWidth: 1,
                flexDirection: "row", gap: 6, paddingHorizontal: 10, paddingVertical: 4,
              }}>
                <Lucide accessible={false} color={pillTone} name={good ? "check" : "x"} size={14} />
                <AppText tone={good ? "success" : "error"} variant="micro">
                  {t(good ? "advancedCalibration.panelHelpAlignedBadge" : "advancedCalibration.panelHelpAvoidBadge")}
                </AppText>
              </View>
              <View style={{
                backgroundColor: darkTheme.colors.canvas, borderColor: darkTheme.colors.border,
                borderRadius: radii.small, borderWidth: 1, height: diagramHeight, overflow: "hidden", width: diagramWidth,
              }}>
                <Svg height={diagramHeight} viewBox="0 0 141 124" width={diagramWidth}>
                  <Rect fill="none" height={104} rx={10} stroke={darkTheme.calibration.overlay.outer} strokeWidth={1.5} width={121} x={10} y={10} />
                  <Rect fill={darkTheme.calibration.overlay.completed} fillOpacity={0.15} height={34} stroke={darkTheme.calibration.overlay.completed} strokeWidth={2} width={121} x={10} y={23} />
                  {dotXs.map((cx) => <Circle cx={cx} cy={62} fill={darkTheme.colors.highlight} key={cx} r={2.5} />)}
                  {good ? (
                    <>
                      <Rect fill={darkTheme.colors.surfaceActive} height={34} stroke={activeColor} strokeWidth={2.5} width={121} x={10} y={67} />
                      {handleCorners.map(([cx, cy]) => (
                        <Circle cx={cx} cy={cy} fill={activeColor} key={`${cx}-${cy}`} r={4} stroke={darkTheme.colors.canvas} strokeWidth={1.5} />
                      ))}
                    </>
                  ) : (
                    <>
                      <Rect fill={darkTheme.colors.errorSurface} fillOpacity={0.45} height={52} stroke={darkTheme.calibration.overlay.overlap} strokeDasharray="5 4" strokeWidth={2} width={121} x={10} y={49} />
                      <Circle cx={70.5} cy={75} fill={darkTheme.colors.errorSurface} r={11} stroke={darkTheme.colors.error} strokeWidth={1.5} />
                      <Path d="M70.5 70.5v5.5m0 3.2v0.5" stroke={darkTheme.colors.error} strokeLinecap="round" strokeWidth={1.8} />
                    </>
                  )}
                </Svg>
              </View>
              <AppText align="center" style={{ fontWeight: "400" }} tone="secondary" variant="micro">
                {t(good ? "advancedCalibration.panelHelpGood" : "advancedCalibration.panelHelpBad")}
              </AppText>
            </View>
          );
        })}
      </View>
    </AppBottomSheet>
  );
}
