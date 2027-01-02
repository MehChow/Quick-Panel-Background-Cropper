import { ActionButton, AppText, PairedActionFooter } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { View } from "react-native";
import type { GalleryCopy } from "./gallery-copy";

interface GalleryActionsSectionProps {
  copy: GalleryCopy;
  onLog: (entry: string) => void;
}

export function GalleryActionsSection({ copy, onLog }: GalleryActionsSectionProps) {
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
      testID="gallery-actions-section"
    >
      <AppText tone="highlight" variant="micro">
        ACTIONS · 56 DP LARGE / 48 DP COMPACT / 16 DP RADIUS
      </AppText>

      <ActionButton
        fullWidth
        label={copy.startCustomizing}
        onPress={() => onLog("action:primary-large")}
        size="large"
        testID="gallery-action-primary-default"
        trailingIcon="arrow-right"
        variant="primary"
      />
      <ActionButton
        fullWidth
        label={`${copy.continueAction} · ${copy.pressedLabel}`}
        onPress={() => onLog("action:primary-pressed")}
        pressed
        size="compact"
        testID="gallery-action-primary-pressed"
        variant="primary"
      />
      <ActionButton
        focused
        fullWidth
        label={`${copy.continueAction} · ${copy.focusedLabel}`}
        onPress={() => onLog("action:primary-focused")}
        size="compact"
        testID="gallery-action-primary-focused"
        variant="primary"
      />
      <ActionButton
        disabled
        fullWidth
        label={`${copy.continueAction} · ${copy.disabledLabel}`}
        onPress={() => onLog("action:primary-disabled")}
        size="compact"
        testID="gallery-action-primary-disabled"
        variant="primary"
      />
      <ActionButton
        busy
        fullWidth
        label={`${copy.continueAction} · ${copy.busyLabel}`}
        size="large"
        testID="gallery-action-primary-busy"
        variant="primary"
      />
      <ActionButton
        fullWidth
        label={`${copy.continueAction} · ${copy.selectedLabel}`}
        onPress={() => onLog("action:selected")}
        selected
        size="compact"
        testID="gallery-action-selected"
        variant="secondary"
      />
      <ActionButton
        error
        fullWidth
        label={`${copy.leaveConfirm} · ${copy.errorLabel}`}
        onPress={() => onLog("action:error")}
        size="compact"
        testID="gallery-action-error"
        variant="destructive"
      />

      <AppText tone="muted" variant="caption">
        50/50 Paired Footer (12 dp gap · compact)
      </AppText>
      <PairedActionFooter
        primaryAction={{
          label: copy.confirmAction,
          onPress: () => onLog("footer-pair:confirm"),
          testID: "gallery-pair-confirm",
        }}
        secondaryAction={{
          label: copy.resetFitAction,
          onPress: () => onLog("footer-pair:reset"),
          testID: "gallery-pair-reset",
        }}
        size="compact"
        testID="gallery-paired-footer-compact"
      />
    </View>
  );
}
