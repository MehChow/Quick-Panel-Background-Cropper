import { ActionButton, AppBottomSheet, AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { getExportSquareRect } from "../../model/panel-geometry";
import type { ImageTransform, PickedImage, QuickPanelPreset } from "../../model/types";
import { PreviewPanelImage } from "./PreviewPanelImage";

interface Props {
  image?: PickedImage | null;
  preset?: QuickPanelPreset;
  previewUri?: string;
  transform?: ImageTransform;
  onClose: () => void;
}

export function CustomizeImagePlacementHelpSheet({ image, preset, previewUri, transform, onClose }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const panel = preset?.visualOrder.map((id) => preset.panels[id])
    .find(({ rect }) => rect.width > rect.height) ?? preset?.panels[preset.visualOrder[0]];
  const square = panel && getExportSquareRect(panel);
  return (
    <AppBottomSheet visible onDismiss={onClose}
      title={t("customize.imagePlacementHelpTitle")} body={t("customize.imagePlacementHelpBody")}
      footer={<ActionButton label={t("mode.gotIt")} fullWidth onPress={onClose} />}>
      <View style={{ padding: 16, alignItems: "center", gap: 12, borderRadius: 24,
        backgroundColor: colors.surfaceElevated, borderWidth: 1, borderColor: colors.border }}>
        <AppText variant="micro" tone="highlight" align="center">{t("customize.squareExport")}</AppText>
        <View style={{ width: 188, height: 188, overflow: "hidden", padding: 11, borderRadius: 16,
          borderWidth: 1, borderColor: colors.highlight, backgroundColor: colors.canvas,
          justifyContent: "space-between", alignItems: "stretch" }}>
          {image && previewUri && transform && square && (
            <PreviewPanelImage image={image} previewUri={previewUri} transform={transform}
              previewScale={186 / square.width} panelX={square.x} panelY={square.y} opacity={0.18} />
          )}
          <AppText variant="micro" align="center" tone="secondary">{t("customize.hiddenTop")}</AppText>
          <View style={{ minHeight: 48, borderRadius: 24, backgroundColor: colors.surfaceActive,
            borderColor: colors.highlight, borderWidth: 1, justifyContent: "center" }}>
            <AppText variant="caption" align="center">{t("customize.visibleSlice")}</AppText>
          </View>
          <AppText variant="micro" align="center" tone="secondary">{t("customize.hiddenBottom")}</AppText>
        </View>
        <AppText align="center" tone="secondary" variant="caption">{t("customize.imagePlacementBoundaryHelp")}</AppText>
      </View>
    </AppBottomSheet>
  );
}
