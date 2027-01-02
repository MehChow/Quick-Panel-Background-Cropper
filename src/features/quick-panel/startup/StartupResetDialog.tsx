import { AppDialog, PairedActionFooter } from "@/components/ui";
import { useTranslation } from "react-i18next";

export type StartupResetDialogMode = "cleanup-failed" | "unreadable";

export interface StartupResetDialogProps {
  busy?: boolean;
  mode: StartupResetDialogMode;
  onExit: () => void;
  onRetry: () => void;
  visible?: boolean;
}

export function StartupResetDialog({
  busy = false,
  mode,
  onExit,
  onRetry,
  visible = true,
}: StartupResetDialogProps) {
  const { t } = useTranslation();

  const body =
    mode === "cleanup-failed"
      ? t("resetUpgrade.cleanupFailedBody")
      : t("resetUpgrade.unreadableBody");

  return (
    <AppDialog
      actions={
        <PairedActionFooter
          primaryAction={{
            busy,
            disabled: busy,
            label: t("resetUpgrade.retryAction"),
            onPress: onRetry,
            testID: "startup-reset-retry",
            variant: "primary",
          }}
          secondaryAction={{
            disabled: busy,
            label: t("resetUpgrade.exitAction"),
            onPress: onExit,
            testID: "startup-reset-exit",
            variant: "secondary",
          }}
          size="compact"
          testID="startup-reset-actions"
        />
      }
      body={body}
      dismissOnBackPress={!busy}
      dismissOnClickOutside={false}
      dismissible={false}
      icon="circle-alert"
      onBackPress={onExit}
      testID="startup-reset-dialog"
      title={t("resetUpgrade.errorTitle")}
      tone="error"
      visible={visible}
    />
  );
}
