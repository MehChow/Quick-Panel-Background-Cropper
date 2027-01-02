import { ActionButton, AppDialog, AppText, PairedActionFooter } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { View } from "react-native";
import type { GalleryCopy } from "./gallery-copy";
import type { GalleryDialogKind } from "./useComponentGalleryState";

interface GalleryDialogsProps {
  activeDialog: GalleryDialogKind;
  copy: GalleryCopy;
  downloadSecondsLeft: number;
  onBlockedDismiss: () => void;
  onCloseDialog: (reason: string) => void;
}

export function GalleryDialogs({
  activeDialog,
  copy,
  downloadSecondsLeft,
  onBlockedDismiss,
  onCloseDialog,
}: GalleryDialogsProps) {
  const { colors, radii } = useAppTheme();

  return (
    <>
      <AppDialog
        actions={
          <ActionButton
            fullWidth
            label={copy.gotItAction}
            onPress={() => onCloseDialog("highlight:cta")}
            size="compact"
            testID="gallery-highlight-dialog-cta"
          />
        }
        badge="v2.0.0"
        onDismiss={() => onCloseDialog("highlight:dismiss")}
        testID="gallery-highlight-dialog"
        title={copy.whatsNewTitle}
        tone="highlight"
        visible={activeDialog === "highlight"}
      >
        {copy.whatsNewItems.map((item) => (
          <View key={item} style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ backgroundColor: colors.highlight, borderRadius: radii.full, height: 5, marginTop: 8, width: 5 }} />
            <AppText style={{ flex: 1 }} tone="secondary" variant="body">{item}</AppText>
          </View>
        ))}
      </AppDialog>

      <AppDialog
        actions={
          <PairedActionFooter
            primaryAction={{ label: copy.leaveConfirm, onPress: () => onCloseDialog("error:leave"), testID: "gallery-error-dialog-confirm", variant: "destructive" }}
            secondaryAction={{ label: copy.leaveStay, onPress: () => onCloseDialog("error:stay"), testID: "gallery-error-dialog-stay" }}
            size="compact"
          />
        }
        body={copy.leaveBody}
        onDismiss={() => onCloseDialog("error:dismiss")}
        testID="gallery-error-dialog"
        title={copy.leaveTitle}
        tone="error"
        visible={activeDialog === "error"}
      />

      <AppDialog
        actions={
          <ActionButton
            fullWidth
            label={copy.gotItAction}
            onPress={() => onCloseDialog("success:cta")}
            size="compact"
            testID="gallery-success-dialog-cta"
          />
        }
        body={copy.successBody}
        onDismiss={() => onCloseDialog("success:dismiss")}
        testID="gallery-success-dialog"
        title={copy.successTitle}
        tone="success"
        visible={activeDialog === "success"}
      />

      <AppDialog
        body={copy.downloadBody}
        dismissible={false}
        icon="loader-circle"
        onBlockedDismissAttempt={onBlockedDismiss}
        testID="gallery-downloading-dialog"
        title={copy.downloadTitle}
        tone="highlight"
        visible={activeDialog === "downloading"}
      >
        <View style={{ backgroundColor: colors.surfaceElevated, borderColor: colors.border, borderRadius: radii.action, borderWidth: 1, gap: 10, padding: 16 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <AppText tone="secondary" variant="caption">{copy.downloadProgress}</AppText>
            <AppText tabularNums tone="highlight" variant="caption">50%</AppText>
          </View>
          <View style={{ backgroundColor: colors.surfaceActive, borderRadius: radii.full, height: 6, overflow: "hidden", width: "100%" }}>
            <View style={{ backgroundColor: colors.highlight, borderRadius: radii.full, height: 6, width: "50%" }} />
          </View>
          <AppText tabularNums tone="muted" variant="micro">
            {`Non-dismissible (Back & scrim blocked) · auto-close in ${downloadSecondsLeft}s`}
          </AppText>
        </View>
      </AppDialog>
    </>
  );
}
