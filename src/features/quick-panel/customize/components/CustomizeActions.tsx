import { ActionButton, PairedActionFooter } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

interface CustomizeActionsProps {
  canReset: boolean;
  isExporting: boolean;
  isProcessingImage: boolean;
  onExport: () => void;
  onPick: () => void;
  onReset: () => void;
  identifiers?: boolean;
}

export function CustomizeActions({
  canReset, isExporting, isProcessingImage, onExport, onPick, onReset, identifiers,
}: CustomizeActionsProps) {
  const { t } = useTranslation();
  const disabled = isExporting || isProcessingImage;
  return (
    <View style={{ gap: 10 }}>
      {!identifiers && (
        <PairedActionFooter gap={10}
          secondaryAction={{ label: t("customize.chooseAnotherImage"), onPress: onPick, disabled }}
          primaryAction={{
            label: t("customize.resetPosition"), variant: "secondary",
            onPress: onReset, disabled: disabled || !canReset,
          }}
        />
      )}
      <ActionButton fullWidth busy={isExporting} disabled={disabled}
        label={t("customize.exportPngs")} onPress={onExport} />
    </View>
  );
}
