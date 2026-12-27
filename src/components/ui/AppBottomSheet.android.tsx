import { NativeSurfaceHost, useAppTheme } from "@/theme";
import { Column, ModalBottomSheet, RNHostView } from "@expo/ui/jetpack-compose";
import { fillMaxWidth, imePadding } from "@expo/ui/jetpack-compose/modifiers";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { AppBottomSheetProps } from "./AppBottomSheet";
import { BottomSheetContent } from "./BottomSheetContent";
import { NativeOverlayContext } from "./NativeOverlayContext";

export type { AppBottomSheetProps } from "./AppBottomSheet";

const OVERLAY_HOST_STYLE = {
  height: 1,
  left: 0,
  position: "absolute" as const,
  top: 0,
  width: 1,
};

export function AppBottomSheet({
  body,
  children,
  dismissible = true,
  footer,
  maxContentHeight,
  onDismiss,
  scrollable = true,
  scrollTestID,
  sheetGesturesEnabled = true,
  testID,
  title,
  visible,
}: AppBottomSheetProps) {
  const { colors, radii, spacing } = useAppTheme();
  const insets = useSafeAreaInsets();

  if (!visible) {
    return null;
  }

  const handleDismiss = () => {
    if (dismissible) {
      onDismiss();
    }
  };

  // ModalBottomSheet applies BottomSheetDefaults.modalWindowInsets automatically
  // (clearing Gesture & Three-Button nav bars + IME), so add balanced internal clearance.
  const bottomPadding = Math.max(spacing.page, insets.bottom > 0 ? spacing.page : 32);

  return (
    <NativeSurfaceHost style={OVERLAY_HOST_STYLE}>
      <ModalBottomSheet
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
                body={body}
                bottomPadding={bottomPadding}
                footer={footer}
                maxContentHeight={maxContentHeight}
                scrollable={scrollable}
                scrollTestID={scrollTestID}
                testID={testID}
                title={title}
              >
                {children}
              </BottomSheetContent>
            </NativeOverlayContext.Provider>
          </RNHostView>
        </Column>
      </ModalBottomSheet>
    </NativeSurfaceHost>
  );
}
