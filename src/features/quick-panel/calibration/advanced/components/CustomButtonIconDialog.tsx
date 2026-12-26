import {
  ActionButton,
  AppBottomSheet,
  AppText,
  SegmentedControl,
} from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import {
  buttonLabelCatalog,
  customButtonIconChoices,
  type CustomButtonIconId,
} from "../../../model/button-labels";
import { ButtonIconChoiceGrid } from "./ButtonIconChoiceGrid";

interface CustomButtonIconDialogProps {
  label: string;
  onClose: () => void;
  onSelect: (iconId: CustomButtonIconId) => void;
  open: boolean;
}

type IconCatalogTab = "preset" | "other";

export function CustomButtonIconDialog({
  label,
  onClose,
  onSelect,
  open,
}: CustomButtonIconDialogProps) {
  return (
    <CustomButtonIconPickerSheet
      key={`${label}-${open ? "open" : "closed"}`}
      label={label}
      onClose={onClose}
      onSelect={onSelect}
      open={open}
    />
  );
}

function CustomButtonIconPickerSheet({
  label,
  onClose,
  onSelect,
  open,
}: CustomButtonIconDialogProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const { height } = useWindowDimensions();
  const [tab, setTab] = useState<IconCatalogTab>("preset");
  const [selectedIconId, setSelectedIconId] = useState<CustomButtonIconId | null>(
    null,
  );
  const presetChoices = buttonLabelCatalog.map((item) => ({
    id: item.iconName,
    label: t(item.translationKey),
  }));
  const otherChoices = customButtonIconChoices.map((item) => ({
    id: item.id,
    label: t(item.translationKey),
  }));
  const activeChoices = tab === "preset" ? presetChoices : otherChoices;
  const maxGridHeight = Math.min(204, Math.max(132, Math.round(height * 0.28)));

  return (
    <AppBottomSheet
      body={t("advancedCalibration.customIconDialogBody", { label })}
      footer={
        <ActionButton
          disabled={!selectedIconId}
          fullWidth
          label={t("advancedCalibration.addCustomButtonLabel", { label })}
          onPress={() => {
            if (selectedIconId) {
              onSelect(selectedIconId);
            }
          }}
          size="large"
          testID="custom-button-icon-confirm"
        />
      }
      onDismiss={onClose}
      scrollable={false}
      testID="custom-button-icon-sheet"
      title={t("advancedCalibration.customIconDialogTitle")}
      visible={open}
    >
      <SegmentedControl
        onValueChange={setTab}
        options={[
          {
            label: `${t("advancedCalibration.customIconPresetTab")} (${presetChoices.length})`,
            testID: "icon-tab-preset",
            value: "preset",
          },
          {
            label: `${t("advancedCalibration.customIconOtherTab")} (${otherChoices.length})`,
            testID: "icon-tab-other",
            value: "other",
          },
        ]}
        testID="custom-button-icon-tabs"
        value={tab}
      />
      <View
        style={{
          alignItems: "center",
          flexDirection: "row",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <AppText
          style={{ letterSpacing: 0.5 }}
          tone="muted"
          variant="micro"
        >
          {t("advancedCalibration.customIconGridCount", {
            total: activeChoices.length,
            visible: Math.min(12, activeChoices.length),
          })}
        </AppText>
        <Lucide
          accessible={false}
          color={colors.muted}
          name="chevrons-up-down"
          size={16}
        />
      </View>
      <ButtonIconChoiceGrid
        key={tab}
        choices={activeChoices}
        maxHeight={maxGridHeight}
        onSelect={setSelectedIconId}
        selectedIconId={selectedIconId}
        testID={tab === "preset" ? "preset-button-icon-grid" : "other-button-icon-grid"}
      />
    </AppBottomSheet>
  );
}
