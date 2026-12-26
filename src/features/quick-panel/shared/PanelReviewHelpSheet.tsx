import { ActionButton, AppBottomSheet, AppText } from "@/components/ui";
import { darkTheme, useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

interface PanelReviewHelpSheetProps {
  onClose: () => void;
}

const dotXs = [40.5, 70.5, 100.5];
const dotYs = [38, 68];

export function PanelReviewHelpSheet({ onClose }: PanelReviewHelpSheetProps) {
  const { t } = useTranslation();
  const { colors, radii } = useAppTheme();
  const { width } = useWindowDimensions();
  const rowWidth = Math.min(520, Math.max(272, width - 48));
  const cardWidth = Math.floor((rowWidth - 12) / 2);
  const diagramWidth = Math.max(88, cardWidth - 24);
  const diagramHeight = Math.min(106, Math.max(76, Math.round((diagramWidth * 106) / 141)));
  const completed = darkTheme.calibration.overlay.completed;

  return (
    <AppBottomSheet
      body={t("advancedCalibration.reviewHelpBody")}
      footer={<ActionButton fullWidth label={t("mode.gotIt")} onPress={onClose} />}
      onDismiss={onClose}
      testID="review-help-sheet"
      title={t("advancedCalibration.reviewHelpTitle")}
      visible
    >
      <View style={{ alignSelf: "center", flexDirection: "row", gap: 12, width: rowWidth }} testID="review-help-examples">
        {(["good", "tooHigh"] as const).map((kind) => {
          const good = kind === "good";
          const pillTone = good ? colors.success : colors.error;
          return (
            <View
              key={kind}
              style={{
                alignItems: "center", backgroundColor: colors.surfaceElevated, borderColor: colors.border,
                borderRadius: radii.action, borderWidth: 1, gap: 8, padding: 12, width: cardWidth,
              }}
              testID={`review-help-card-${kind}`}
            >
              <View style={{
                alignItems: "center", backgroundColor: good ? colors.successSurface : colors.errorSurface,
                borderColor: pillTone, borderRadius: radii.full, borderWidth: 1,
                flexDirection: "row", gap: 6, paddingHorizontal: 10, paddingVertical: 4,
              }}>
                <Lucide accessible={false} color={pillTone} name={good ? "check" : "x"} size={14} />
                <AppText tone={good ? "success" : "error"} variant="micro">
                  {t(good ? "advancedCalibration.panelHelpAlignedBadge" : "advancedCalibration.reviewHelpTooHighBadge")}
                </AppText>
              </View>
              <View style={{
                backgroundColor: darkTheme.colors.canvas, borderColor: darkTheme.colors.border,
                borderRadius: radii.small, borderWidth: 1, height: diagramHeight, overflow: "hidden", width: diagramWidth,
              }}>
                <Svg height={diagramHeight} viewBox="0 0 141 106" width={diagramWidth}>
                  {dotYs.flatMap((cy) =>
                    dotXs.map((cx) => <Circle cx={cx} cy={cy} fill={darkTheme.colors.highlight} key={`${cx}-${cy}`} r={3} />),
                  )}
                  <Path d="M18.5 8h46v24h-54V16a8 8 0 0 1 8-8Z" fill={completed} fillOpacity={0.15} stroke={completed} strokeWidth={2} />
                  <Path d="M76.5 8h46a8 8 0 0 1 8 8v16h-54V8Z" fill={completed} fillOpacity={0.15} stroke={completed} strokeWidth={2} />
                  <Rect
                    fill={good ? completed : darkTheme.colors.error}
                    fillOpacity={0.15}
                    height={18}
                    stroke={good ? completed : darkTheme.colors.error}
                    strokeDasharray={good ? undefined : "5 3"}
                    strokeWidth={2}
                    width={120}
                    x={10.5}
                    y={good ? 44 : 38}
                  />
                  <Path d="M10.5 74h54v24h-46a8 8 0 0 1-8-8V74Z" fill={completed} fillOpacity={0.15} stroke={completed} strokeWidth={2} />
                  <Path d="M76.5 74h54v16a8 8 0 0 1-8 8h-46V74Z" fill={completed} fillOpacity={0.15} stroke={completed} strokeWidth={2} />
                </Svg>
              </View>
              <AppText align="center" style={{ fontWeight: "400" }} tone="secondary" variant="micro">
                {t(good ? "advancedCalibration.reviewHelpAlignedCaption" : "advancedCalibration.reviewHelpTooHighCaption")}
              </AppText>
            </View>
          );
        })}
      </View>
    </AppBottomSheet>
  );
}
