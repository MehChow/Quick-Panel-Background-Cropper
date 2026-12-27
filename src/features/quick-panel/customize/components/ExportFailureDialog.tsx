import { AppDialog, PairedActionFooter } from "@/components/ui";
import { useTranslation } from "react-i18next";
import type { ExportFailure, ExportFailureKind } from "../../model/export-status";

interface ExportFailureDialogProps {
  busy?: boolean;
  failure: ExportFailure | null;
  onClose: () => void;
  onRetry: () => void;
}

const FAILURE_COPY_KEYS: Record<
  ExportFailureKind,
  { body: string; title: string }
> = {
  capture: {
    title: "export.captureFailedTitle",
    body: "export.captureFailedBody",
  },
  permissionDenied: {
    title: "export.permissionDeniedTitle",
    body: "export.permissionDeniedBody",
  },
  galleryWrite: {
    title: "export.galleryFailedTitle",
    body: "export.galleryWriteNoneBody",
  },
  galleryPartialWrite: {
    title: "export.galleryFailedTitle",
    body: "export.galleryPartialBody",
  },
};

export function ExportFailureDialog({
  busy = false,
  failure,
  onClose,
  onRetry,
}: ExportFailureDialogProps) {
  const { t } = useTranslation();

  if (!failure) {
    return null;
  }

  const copy = FAILURE_COPY_KEYS[failure.kind];

  return (
    <AppDialog
      actions={
        <PairedActionFooter
          gap={12}
          primaryAction={{
            disabled: busy,
            label: t("export.tryAgain"),
            onPress: onRetry,
          }}
          secondaryAction={{
            disabled: busy,
            label: t("common.close"),
            onPress: onClose,
          }}
        />
      }
      body={t(copy.body)}
      icon="circle-alert"
      onDismiss={onClose}
      testID="export-failure-dialog"
      title={t(copy.title)}
      tone="error"
      visible
    />
  );
}
