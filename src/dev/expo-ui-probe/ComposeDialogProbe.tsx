import type { QpbcTheme } from "@/theme";
import { Modal, Text, View } from "react-native";
import type { ProbeCopy } from "./probe-copy";

interface ComposeDialogProbeProps {
  copy: ProbeCopy;
  dialogWidth: number;
  isPresented: boolean;
  onBlockedDismissAttempt: () => void;
  progress: number;
  remainingSeconds: number;
  theme: QpbcTheme;
}

export function ComposeDialogProbe({
  copy,
  dialogWidth,
  isPresented,
  onBlockedDismissAttempt,
  progress,
  remainingSeconds,
  theme,
}: ComposeDialogProbeProps) {
  if (!isPresented) {
    return null;
  }
  const { colors, radii, typography } = theme;
  return (
    <Modal
      onRequestClose={onBlockedDismissAttempt}
      statusBarTranslucent
      transparent
      visible={isPresented}
    >
      <View
        style={{
          alignItems: "center",
          backgroundColor: `${colors.scrim}A3`,
          flex: 1,
          justifyContent: "center",
          padding: 24,
        }}
      >
        <View
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radii.sheet,
            borderWidth: 1,
            gap: 16,
            padding: 24,
            width: dialogWidth,
          }}
          testID="probe-download-dialog"
        >
          <Text style={[typography.title, { color: colors.ink }]}>{copy.downloadTitle}</Text>
          <Text style={[typography.body, { color: colors.secondary }]}>{copy.downloadBody}</Text>
          <Text style={[typography.caption, { color: colors.highlight }]}>
            {`${copy.downloadProgressLabel}: ${Math.round(progress * 100)}% (${remainingSeconds}s)`}
          </Text>
        </View>
      </View>
    </Modal>
  );
}
