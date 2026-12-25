import { useAppTheme } from "@/theme";
import { Modal, Pressable, View } from "react-native";
import {
  DialogCardContent,
  type DialogCardContentProps,
  type DialogTone,
} from "./DialogCardContent";

export type { DialogTone };

export interface AppDialogProps extends DialogCardContentProps {
  dismissible?: boolean;
  onBlockedDismissAttempt?: () => void;
  onDismiss?: () => void;
  visible: boolean;
}

export function AppDialog({
  dismissible = true,
  onBlockedDismissAttempt,
  onDismiss,
  visible,
  ...cardProps
}: AppDialogProps) {
  const { colors } = useAppTheme();

  if (!visible) {
    return null;
  }

  const handleDismissRequest = () => {
    if (!dismissible) {
      onBlockedDismissAttempt?.();
      return;
    }
    onDismiss?.();
  };

  return (
    <Modal
      animationType="fade"
      onRequestClose={handleDismissRequest}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View
        style={{
          alignItems: "center",
          backgroundColor: `${colors.scrim}A3`,
          flex: 1,
          justifyContent: "center",
          paddingHorizontal: 24,
        }}
      >
        <Pressable
          accessibilityElementsHidden
          importantForAccessibility="no"
          onPress={handleDismissRequest}
          style={{ bottom: 0, left: 0, position: "absolute", right: 0, top: 0 }}
          testID={cardProps.testID ? `${cardProps.testID}-scrim` : undefined}
        />
        <DialogCardContent {...cardProps} />
      </View>
    </Modal>
  );
}
