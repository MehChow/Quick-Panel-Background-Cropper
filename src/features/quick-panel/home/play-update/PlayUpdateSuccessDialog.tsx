import { ActionButton, AppDialog } from "@/components/ui";
import { useTranslation } from "react-i18next";

interface PlayUpdateSuccessDialogProps {
  onAcknowledge: () => void;
  open: boolean;
}

export function PlayUpdateSuccessDialog({
  onAcknowledge,
  open,
}: PlayUpdateSuccessDialogProps) {
  const { t } = useTranslation();

  return (
    <AppDialog
      actions={
        <ActionButton
          fullWidth
          label={t("playUpdate.successAction")}
          onPress={onAcknowledge}
          size="compact"
          testID="play-update-success-action"
          variant="primary"
        />
      }
      body={t("playUpdate.successDescription")}
      dismissible
      icon="circle-check"
      onDismiss={onAcknowledge}
      testID="play-update-success-dialog"
      title={t("playUpdate.successTitle")}
      tone="success"
      visible={open}
    />
  );
}
