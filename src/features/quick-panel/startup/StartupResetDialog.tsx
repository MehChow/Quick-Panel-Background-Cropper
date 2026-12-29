import { AppDialog, PairedActionFooter } from "@/components/ui";
import { useTranslation } from "react-i18next";

export type StartupResetDialogMode =
  | "legacy-consent-required"
  | "cleanup-failed"
  | "unreadable";

export interface StartupResetDialogProps {
  busy?: boolean;
  mode: StartupResetDialogMode;
  onContinue: () => void;
  onExit: () => void;
  onRetry: () => void;
  visible?: boolean;
}

export function StartupResetDialog({
  busy = false,
  mode,
  onContinue,
  onExit,
  onRetry,
  visible = true,
}: StartupResetDialogProps) {
  const { t } = useTranslation();

  const isLegacyConsent = mode === "legacy-consent-required";
  const title = isLegacyConsent
    ? t("resetUpgrade.title")
    : t("resetUpgrade.errorTitle");
  const body = isLegacyConsent
    ? t("resetUpgrade.body")
    : mode === "cleanup-failed"
      ? t("resetUpgrade.cleanupFailedBody")
      : t("resetUpgrade.unreadableBody");

  return (
    <AppDialog
      actions={
        <PairedActionFooter
          primaryAction={
            isLegacyConsent
              ? {
                  busy,
                  disabled: busy,
                  label: t("resetUpgrade.continueAction"),
                  onPress: onContinue,
                  testID: "startup-reset-continue",
                  variant: "destructive",
                }
              : {
                  busy,
                  disabled: busy,
                  label: t("resetUpgrade.retryAction"),
                  onPress: onRetry,
                  testID: "startup-reset-retry",
                  variant: "primary",
                }
          }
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
      title={title}
      tone="error"
      visible={visible}
    />
  );
}
