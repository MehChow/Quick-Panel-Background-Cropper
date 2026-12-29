import type { QpbcTheme } from "@/theme";
import { Pressable, Text, View } from "react-native";
import type { ProbeCopy } from "./probe-copy";

interface ProbeOverlayTriggersProps {
  copy: ProbeCopy;
  onOpenComposeSheet: () => void;
  onOpenDownloadDialog: () => void;
  onOpenHelpSheet: () => void;
  onOpenInteractiveSheet: () => void;
  theme: QpbcTheme;
}

export function ProbeOverlayTriggers({
  copy,
  onOpenComposeSheet,
  onOpenDownloadDialog,
  onOpenHelpSheet,
  onOpenInteractiveSheet,
  theme,
}: ProbeOverlayTriggersProps) {
  const { colors, radii, spacing, typography } = theme;
  const triggers = [
    { id: "probe-open-help-sheet", label: copy.openHelpSheet, onPress: onOpenHelpSheet },
    { id: "probe-open-interactive-sheet", label: copy.openInteractiveSheet, onPress: onOpenInteractiveSheet },
    { id: "probe-open-compose-sheet", label: copy.openComposeSheet, onPress: onOpenComposeSheet },
    { id: "probe-open-download-dialog", label: copy.openDownloadDialog, onPress: onOpenDownloadDialog },
  ];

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
      testID="probe-overlays-section"
    >
      <Text style={[typography.section, { color: colors.ink }]}>
        03 · Sheets & Non-Dismissible Dialog
      </Text>
      {triggers.map((trigger) => (
        <Pressable
          key={trigger.id}
          onPress={trigger.onPress}
          style={{
            alignItems: "center",
            backgroundColor: colors.actionSecondary,
            borderColor: colors.actionSecondaryBorder,
            borderRadius: radii.action,
            borderWidth: 1,
            justifyContent: "center",
            minHeight: 48,
            paddingHorizontal: 14,
          }}
          testID={trigger.id}
        >
          <Text style={[typography.bodyStrong, { color: colors.ink }]}>{trigger.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
