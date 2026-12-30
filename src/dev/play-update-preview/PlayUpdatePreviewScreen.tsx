import { ActionButton, AppText, QuietToolbar, ScreenShell } from "@/components/ui";
import { PlayUpdateDialog, type UpdateDialogState } from "@/features/quick-panel/home/play-update/PlayUpdateDialog";
import { PlayUpdateSuccessDialog } from "@/features/quick-panel/home/play-update/PlayUpdateSuccessDialog";
import { activeReleaseAnnouncement } from "@/features/quick-panel/release/ReleaseAnnouncementContent";
import { ReleaseAnnouncementDialog } from "@/features/quick-panel/release/ReleaseAnnouncementDialog";
import { useAppTheme } from "@/theme";
import { type Href, useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

type PreviewState =
  | "announcement"
  | "offer"
  | "disabled"
  | "updating"
  | "progress"
  | "installing"
  | "error"
  | "complete";

const PREVIEW_STATES: readonly PreviewState[] = [
  "announcement",
  "offer",
  "disabled",
  "updating",
  "progress",
  "installing",
  "error",
  "complete",
];

function resolveDialogState(selected: PreviewState | null): UpdateDialogState {
  if (selected === "error") return "error";
  if (selected === "updating" || selected === "progress" || selected === "installing") {
    return "updating";
  }
  return "offer";
}

export function PlayUpdatePreviewScreen() {
  const { t } = useTranslation();
  const { spacing } = useAppTheme();
  const router = useRouter();
  const [selected, setSelected] = useState<PreviewState | null>(null);
  const close = () => setSelected(null);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/" as Href);
  };

  const isPlayUpdateDialogOpen =
    selected !== null && selected !== "announcement" && selected !== "complete";

  const needsPreviewClose =
    selected === "disabled" ||
    selected === "updating" ||
    selected === "progress" ||
    selected === "installing";

  return (
    <ScreenShell
      centerContent={false}
      contentGap={spacing.md}
      footer={
        <ActionButton
          fullWidth
          label={t("playUpdate.previewBack")}
          onPress={handleBack}
          size="compact"
          testID="update-preview-back-footer"
          variant="secondary"
        />
      }
      header={
        <QuietToolbar
          onBack={handleBack}
          testID="update-preview-toolbar"
          title={t("playUpdate.previewPage")}
        />
      }
      scrollable
      testID="update-dialog-preview-screen"
    >
      <AppText tone="secondary" variant="body">
        {t("playUpdate.previewHint")}
      </AppText>

      <View style={{ gap: spacing.compact, width: "100%" }}>
        {PREVIEW_STATES.map((item) => (
          <ActionButton
            key={item}
            fullWidth
            label={t(`playUpdate.preview.${item}`)}
            onPress={() => setSelected(item)}
            size="compact"
            testID={`update-preview-state-${item}`}
            variant="secondary"
          />
        ))}
      </View>

      <ReleaseAnnouncementDialog
        descriptor={activeReleaseAnnouncement}
        onDismiss={close}
        open={selected === "announcement"}
      />

      <PlayUpdateDialog
        actionsDisabled={selected === "disabled"}
        installing={selected === "installing"}
        onClosePreview={needsPreviewClose ? close : undefined}
        onPostpone={close}
        onUpdate={close}
        open={isPlayUpdateDialogOpen}
        progress={selected === "progress" ? 50 : null}
        state={resolveDialogState(selected)}
      />

      <PlayUpdateSuccessDialog
        onAcknowledge={close}
        open={selected === "complete"}
      />
    </ScreenShell>
  );
}
