import { AppDialog, PairedActionFooter } from "@/components/ui";
import { useTranslation } from "react-i18next";

interface Props {
  onClose: () => void;
  onLeave: () => void;
  open: boolean;
}

export function AdvancedCalibrationLeaveDialog({ onClose, onLeave, open }: Props) {
  const { t } = useTranslation();
  return (
    <AppDialog
      visible={open}
      onDismiss={onClose}
      tone="error"
      title={t("advancedCalibration.leaveTitle")}
      body={t("advancedCalibration.leaveBody")}
      actions={
        <PairedActionFooter
          secondaryAction={{ label: t("setup.stay"), onPress: onClose }}
          primaryAction={{ label: t("advancedCalibration.leaveConfirm"), variant: "destructive", onPress: onLeave }}
        />
      }
    />
  );
}
