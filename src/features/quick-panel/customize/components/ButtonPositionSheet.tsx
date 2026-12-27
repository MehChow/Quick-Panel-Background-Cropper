import { ActionButton, AppBottomSheet } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ButtonAdjustmentSlider } from "./ButtonAdjustmentSlider";
import type { ButtonCustomizeControlsProps } from "./ButtonCustomizeControls";

interface ButtonPositionSheetProps extends ButtonCustomizeControlsProps {
  onClose: () => void;
  open: boolean;
}

// Temporary 2.0 sheet container hosting axis sliders until Ticket 16 delivers the
// transactional Together/Apart/padding Position sheet.
export function ButtonPositionSheet({
  onClose,
  open,
  ...props
}: ButtonPositionSheetProps) {
  const { t } = useTranslation();

  return (
    <AppBottomSheet
      footer={<ActionButton fullWidth label={t("common.close")} onPress={onClose} />}
      onDismiss={onClose}
      testID="button-position-sheet"
      title={t("customize.positionRowTitle")}
      visible={open}
    >
      <View style={{ paddingVertical: 8 }}>
        <ButtonAdjustmentSlider {...props} />
      </View>
    </AppBottomSheet>
  );
}
