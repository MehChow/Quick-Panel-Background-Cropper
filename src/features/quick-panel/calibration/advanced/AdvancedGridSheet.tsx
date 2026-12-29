import { ActionButton, AppBottomSheet } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import type { AdvancedTarget } from "../../model/types";
import { GRID_EXAMPLE_CROP, GridExampleCard } from "./components/GridExampleCard";

interface Props {
  onClose: () => void;
  target: AdvancedTarget;
}

export function AdvancedGridSheet({ onClose, target }: Props) {
  const { t } = useTranslation();
  const { calibration } = useAppTheme();
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(520, Math.max(272, width - 48));
  const cardWidth = (contentWidth - 12) / 2;
  const cropWidth = Math.min(120, Math.max(72, cardWidth - 45));
  const cropHeight = (cropWidth * GRID_EXAMPLE_CROP.height) / GRID_EXAMPLE_CROP.width;
  const scale = cropWidth / GRID_EXAMPLE_CROP.width;
  const diagramHeight = cropHeight + 16;
  const subtitleKey =
    target === "buttons"
      ? "advancedCalibration.buttonGridSheetSubtitle"
      : target === "combined"
        ? "advancedCalibration.combinedGridSheetSubtitle"
        : "advancedCalibration.gridSheetSubtitle";

  return (
    <AppBottomSheet
      body={t(subtitleKey)}
      footer={<ActionButton fullWidth label={t("mode.gotIt")} onPress={onClose} />}
      onDismiss={onClose}
      testID="grid-help-sheet"
      title={t("advancedCalibration.gridSheetTitle")}
      visible
    >
      <View style={{ flexDirection: "row", gap: 12, width: "100%" }} testID="grid-help-examples">
        <GridExampleCard
          axis="columns"
          caption={t("advancedCalibration.gridExampleColumnsCaption")}
          count={4}
          cropHeight={cropHeight}
          cropWidth={cropWidth}
          diagramHeight={diagramHeight}
          guideColor={calibration.overlay.completed}
          heading={t("advancedCalibration.gridExampleColumns")}
          headingColor={calibration.ui.completed}
          scale={scale}
        />
        <GridExampleCard
          axis="rows"
          caption={t("advancedCalibration.gridExampleRowsCaption")}
          count={8}
          cropHeight={cropHeight}
          cropWidth={cropWidth}
          diagramHeight={diagramHeight}
          guideColor={calibration.overlay.button}
          heading={t("advancedCalibration.gridExampleRows")}
          headingColor={calibration.ui.button}
          scale={scale}
        />
      </View>
    </AppBottomSheet>
  );
}
