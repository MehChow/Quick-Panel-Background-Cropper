import { NativeSurfaceHost, useAppTheme } from "@/theme";
import { Column, ModalBottomSheet, type ModalBottomSheetRef, RNHostView } from "@expo/ui/jetpack-compose";
import { fillMaxWidth, imePadding } from "@expo/ui/jetpack-compose/modifiers";
import { useRef } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { AppBottomSheetProps } from "./AppBottomSheet";
import { BottomSheetContent } from "./BottomSheetContent";
import { HeaderDraggableBottomSheet } from "./HeaderDraggableBottomSheet";
import { NativeOverlayContext } from "./NativeOverlayContext";

export type { AppBottomSheetProps, BottomSheetDragDismissZone } from "./AppBottomSheet";

const OVERLAY_HOST_STYLE = {
  height: 1,
  left: 0,
  position: "absolute" as const,
  top: 0,
  width: 1,
};

export function AppBottomSheet({
  dragDismissZone = "sheet",
  visible,
  ...props
}: AppBottomSheetProps) {
  if (dragDismissZone === "header") {
    return <HeaderDraggableBottomSheet {...props} visible={visible} />;
  }
  return visible ? <PresentedSheet {...props} /> : null;
}

function PresentedSheet({
  dismissible = true,
  onDismiss,
  sheetGesturesEnabled = true,
  ...content
}: Omit<AppBottomSheetProps, "dragDismissZone" | "visible">) {
  const { colors, radii, spacing } = useAppTheme();
  const insets = useSafeAreaInsets();
  const sheet = useRef<ModalBottomSheetRef>(null);
  const closing = useRef(false);

  const closeWithAction = async (action: () => void) => {
    if (closing.current) return;
    closing.current = true;
    const current = sheet.current;
    try {
      await current?.hide();
    } catch {
      // Still honor the button if native dismissal fails.
    }
    if (sheet.current === current) action();
  };

  // Compose already animates Back, swipe and scrim dismissals.
  const handleDismiss = () => {
    if (dismissible && !closing.current) {
      closing.current = true;
      onDismiss();
    }
  };

  // ModalBottomSheet applies BottomSheetDefaults.modalWindowInsets automatically
  // (clearing Gesture & Three-Button nav bars + IME), so add balanced internal clearance.
  const bottomPadding = Math.max(spacing.page, insets.bottom > 0 ? spacing.page : 32);

  return (
    <NativeSurfaceHost style={OVERLAY_HOST_STYLE}>
      <ModalBottomSheet
        ref={sheet}
        containerColor={colors.surface}
        contentColor={colors.ink}
        onDismissRequest={handleDismiss}
        properties={{
          shouldDismissOnBackPress: dismissible,
          shouldDismissOnClickOutside: dismissible,
        }}
        scrimColor={`${colors.scrim}A3`}
        sheetGesturesEnabled={dismissible && sheetGesturesEnabled}
        showDragHandle
        skipPartiallyExpanded
      >
        <ModalBottomSheet.DragHandle>
          <RNHostView matchContents={{ vertical: true }} modifiers={[fillMaxWidth()]}>
            <View
              style={{
                alignItems: "center",
                borderColor: colors.border,
                borderTopLeftRadius: radii.sheet,
                borderTopRightRadius: radii.sheet,
                borderTopWidth: 1,
                paddingBottom: 4,
                paddingTop: 12,
                width: "100%",
              }}
            >
              <View
                style={{
                  backgroundColor: colors.borderStrong,
                  borderRadius: radii.full,
                  height: 4,
                  width: 40,
                }}
              />
            </View>
          </RNHostView>
        </ModalBottomSheet.DragHandle>
        <Column modifiers={[fillMaxWidth(), imePadding()]}>
          <RNHostView matchContents={{ vertical: true }} modifiers={[fillMaxWidth()]}>
            <NativeOverlayContext.Provider value>
              <BottomSheetContent
                {...content}
                bottomPadding={bottomPadding}
                onAction={closeWithAction}
              />
            </NativeOverlayContext.Provider>
          </RNHostView>
        </Column>
      </ModalBottomSheet>
    </NativeSurfaceHost>
  );
}
