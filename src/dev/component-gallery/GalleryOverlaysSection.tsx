import { ActionButton, AppText, PairedActionFooter } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { View } from "react-native";
import type { GalleryCopy } from "./gallery-copy";
import { GalleryDialogs } from "./GalleryDialogs";
import { GalleryHelpSheet } from "./GalleryHelpSheet";
import type { GalleryDialogKind } from "./useComponentGalleryState";

interface GalleryOverlaysSectionProps {
  activeDialog: GalleryDialogKind;
  blockedDismissAttempts: number;
  copy: GalleryCopy;
  downloadSecondsLeft: number;
  isHelpSheetOpen: boolean;
  onBlockedDismiss: () => void;
  onCloseDialog: (reason: string) => void;
  onCloseHelpSheet: (reason: string) => void;
  onOpenDialog: (kind: Exclude<GalleryDialogKind, "none">) => void;
  onOpenHelpSheet: () => void;
}

export function GalleryOverlaysSection({
  activeDialog,
  blockedDismissAttempts,
  copy,
  downloadSecondsLeft,
  isHelpSheetOpen,
  onBlockedDismiss,
  onCloseDialog,
  onCloseHelpSheet,
  onOpenDialog,
  onOpenHelpSheet,
}: GalleryOverlaysSectionProps) {
  const { colors, radii, spacing } = useAppTheme();

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderRadius: radii.large,
        borderWidth: 1,
        gap: spacing.compact,
        padding: spacing.md,
      }}
      testID="gallery-overlays-section"
    >
      <AppText tone="highlight" variant="micro">
        OVERLAYS · 28 DP SHEET & DIALOGS (DISMISSIBLE + NON-DISMISSIBLE)
      </AppText>
      <AppText tabularNums tone="muted" variant="caption">
        {`Blocked Back/scrim attempts on downloading dialog: ${blockedDismissAttempts}`}
      </AppText>

      <PairedActionFooter
        primaryAction={{
          label: "Help sheet (28dp)",
          onPress: onOpenHelpSheet,
          testID: "gallery-open-help-sheet",
        }}
        secondaryAction={{
          label: "Highlight dialog",
          onPress: () => onOpenDialog("highlight"),
          testID: "gallery-open-highlight-dialog",
        }}
        size="compact"
      />
      <PairedActionFooter
        primaryAction={{
          label: "Non-dismissible 50%",
          onPress: () => onOpenDialog("downloading"),
          testID: "gallery-open-download-dialog",
        }}
        secondaryAction={{
          label: "Error dialog",
          onPress: () => onOpenDialog("error"),
          testID: "gallery-open-error-dialog",
          variant: "destructive",
        }}
        size="compact"
      />
      <ActionButton
        fullWidth
        label="Success dialog"
        onPress={() => onOpenDialog("success")}
        size="compact"
        testID="gallery-open-success-dialog"
        variant="secondary"
      />

      <GalleryDialogs
        activeDialog={activeDialog}
        copy={copy}
        downloadSecondsLeft={downloadSecondsLeft}
        onBlockedDismiss={onBlockedDismiss}
        onCloseDialog={onCloseDialog}
      />
      <GalleryHelpSheet
        copy={copy}
        onClose={onCloseHelpSheet}
        visible={isHelpSheetOpen}
      />
    </View>
  );
}
