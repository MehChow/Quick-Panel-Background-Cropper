import { AppDialog, AppText, PairedActionFooter } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";
import { PlayUpdateProgressBlock } from "./PlayUpdateProgressBlock";

export type UpdateDialogState = "offer" | "updating" | "error";

export interface PlayUpdateDialogProps {
  actionsDisabled?: boolean;
  installing?: boolean;
  onClosePreview?: () => void;
  onPostpone: () => void;
  onUpdate: () => void;
  open: boolean;
  progress: number | null;
  state: UpdateDialogState;
}

export function PlayUpdateDialog({
  actionsDisabled = false,
  installing = false,
  onClosePreview,
  onPostpone,
  onUpdate,
  open,
  progress,
  state,
}: PlayUpdateDialogProps) {
  const { t } = useTranslation();

  const isUpdating = state === "updating";
  const isError = state === "error";
  const title = isError
    ? t("playUpdate.failedTitle")
    : isUpdating
      ? installing
        ? t("playUpdate.installingTitle")
        : t("playUpdate.downloadingTitle")
      : t("playUpdate.title");
  const body = isError
    ? t("playUpdate.failed")
    : isUpdating
      ? t("playUpdate.downloadingDescription")
      : t("playUpdate.description");

  const actions = isUpdating ? undefined : (
    <PairedActionFooter
      primaryAction={{
        disabled: actionsDisabled,
        label: t(isError ? "playUpdate.retry" : "playUpdate.update"),
        onPress: onUpdate,
        testID: "play-update-confirm",
        variant: "primary",
      }}
      secondaryAction={{
        disabled: actionsDisabled,
        label: t("playUpdate.notNow"),
        onPress: onPostpone,
        testID: "play-update-postpone",
        variant: "secondary",
      }}
      size="compact"
      testID="play-update-actions"
    />
  );

  const content =
    isUpdating || onClosePreview ? (
      <>
        {isUpdating ? (
          <PlayUpdateProgressBlock installing={installing} progress={progress} />
        ) : null}
        {onClosePreview ? (
          <Pressable
            accessibilityRole="button"
            onPress={onClosePreview}
            style={{
              alignItems: "center",
              justifyContent: "center",
              minHeight: 48,
              paddingHorizontal: 12,
            }}
            testID="play-update-close-preview"
          >
            <AppText align="center" tone="muted" variant="caption">
              {t("playUpdate.closePreview")}
            </AppText>
          </Pressable>
        ) : null}
      </>
    ) : undefined;

  return (
    <AppDialog
      actions={actions}
      body={body}
      dismissOnBackPress={false}
      dismissOnClickOutside={false}
      dismissible={false}
      icon={isError ? "circle-alert" : "download"}
      testID={`play-update-dialog-${state}`}
      title={title}
      tone={isError ? "error" : "highlight"}
      visible={open}
    >
      {content}
    </AppDialog>
  );
}
