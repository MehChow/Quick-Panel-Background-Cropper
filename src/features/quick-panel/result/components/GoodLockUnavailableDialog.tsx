import { AppDialog, PairedActionFooter } from "@/components/ui";
import { useTranslation } from "react-i18next";

interface GoodLockUnavailableDialogProps {
  isOpeningSamsungStore: boolean;
  onClose: () => void;
  onOpenSamsungStore: () => Promise<void>;
  open: boolean;
}

export function GoodLockUnavailableDialog({
  isOpeningSamsungStore,
  onClose,
  onOpenSamsungStore,
  open,
}: GoodLockUnavailableDialogProps) {
  const { t } = useTranslation();

  return (
    <AppDialog
      actions={
        <PairedActionFooter
          gap={12}
          primaryAction={{
            busy: isOpeningSamsungStore,
            disabled: isOpeningSamsungStore,
            label: isOpeningSamsungStore
              ? t("export.openingSamsungStore")
              : t("export.openSamsungStore"),
            onPress: () => {
              void onOpenSamsungStore();
            },
            testID: "good-lock-dialog-store",
            variant: "primary",
          }}
          secondaryAction={{
            disabled: isOpeningSamsungStore,
            label: t("common.close"),
            onPress: onClose,
            testID: "good-lock-dialog-close",
            variant: "secondary",
          }}
          size="compact"
          testID="good-lock-dialog-actions"
        />
      }
      body={t("export.goodLockUnavailableDescription")}
      dismissible={!isOpeningSamsungStore}
      icon="info"
      onDismiss={onClose}
      testID="good-lock-unavailable-dialog"
      title={t("export.goodLockUnavailableTitle")}
      tone="neutral"
      visible={open}
    />
  );
}
