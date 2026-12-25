import { NativeSurfaceHost } from "@/theme";
import { BasicAlertDialog, RNHostView } from "@expo/ui/jetpack-compose";
import { View } from "react-native";
import type { AppDialogProps } from "./AppDialog";
import { DialogCardContent, type DialogTone } from "./DialogCardContent";
import { NativeOverlayContext } from "./NativeOverlayContext";

export type { AppDialogProps, DialogTone };

const OVERLAY_HOST_STYLE = {
  height: 1,
  left: 0,
  position: "absolute" as const,
  top: 0,
  width: 1,
};

export function AppDialog({
  dismissible = true,
  onBlockedDismissAttempt,
  onDismiss,
  visible,
  ...cardProps
}: AppDialogProps) {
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
    <NativeSurfaceHost style={OVERLAY_HOST_STYLE}>
      <BasicAlertDialog
        onDismissRequest={handleDismissRequest}
        properties={{
          decorFitsSystemWindows: true,
          dismissOnBackPress: dismissible,
          dismissOnClickOutside: dismissible,
          usePlatformDefaultWidth: false,
        }}
      >
        <RNHostView matchContents>
          <NativeOverlayContext.Provider value>
            <View collapsable={false}>
              <DialogCardContent {...cardProps} />
            </View>
          </NativeOverlayContext.Provider>
        </RNHostView>
      </BasicAlertDialog>
    </NativeSurfaceHost>
  );
}
