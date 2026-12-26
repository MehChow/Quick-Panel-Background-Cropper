import { AppText, ToggleRow } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type { ControlPanelId, PanelRect, PickedImage } from "../../../model/types";
import { advancedPanelPhases } from "../advanced-steps";
import { CalibrationAreaPreview } from "./CalibrationAreaPreview";

interface Props {
  enabledPanels: ControlPanelId[];
  outerRect: PanelRect;
  screenshot: PickedImage;
  onEnabledPanelsChange: (enabledPanels: ControlPanelId[]) => void;
}

const icons = {
  buttonBox: "layout-grid",
  brightness: "sun",
  volume: "volume-2",
  mediaPlayer: "music",
} as const;

export function AdvancedPanelSelection({
  enabledPanels,
  outerRect,
  screenshot,
  onEnabledPanelsChange,
}: Props) {
  const { t } = useTranslation();
  const { colors, radii, spacing } = useAppTheme();

  return (
    <CalibrationAreaPreview outerRect={outerRect} screenshot={screenshot}>
      {(peek) => (
        <View style={{ gap: spacing.compact }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <AppText variant="micro" tone="muted" style={{ flex: 1, letterSpacing: 0.5 }}>
              {t("setup.controlsSection")}
            </AppText>
            {peek}
          </View>
          <View style={{ borderRadius: radii.action, overflow: "hidden", backgroundColor: colors.border }}>
            {advancedPanelPhases.map((id, index) => (
              <Fragment key={id}>
                {index > 0 && <View style={{ height: 1 }} />}
                <ToggleRow
                  icon={icons[id]}
                  label={t(`panels.${id}`)}
                  value={enabledPanels.includes(id)}
                  onValueChange={(checked) => onEnabledPanelsChange(
                    advancedPanelPhases.filter((panel) => panel === id ? checked : enabledPanels.includes(panel)),
                  )}
                />
              </Fragment>
            ))}
            <View pointerEvents="none" style={{
              position: "absolute", inset: 0, borderRadius: radii.action, borderWidth: 1, borderColor: colors.border,
            }} />
          </View>
          <AppText variant="caption" tone={enabledPanels.length ? "muted" : "error"} style={{ fontWeight: "400" }}>
            {t("errors.selectControl")}
          </AppText>
        </View>
      )}
    </CalibrationAreaPreview>
  );
}
