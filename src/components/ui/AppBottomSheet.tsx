import { useAppTheme } from "@/theme";
import { KeyboardAvoidingView, Modal, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomSheetContent, type BottomSheetContentProps } from "./BottomSheetContent";
import { HeaderDraggableBottomSheet } from "./HeaderDraggableBottomSheet";
import { resolveSheetBottomPadding } from "./layout-metrics";

export type BottomSheetDragDismissZone = "sheet" | "header";

export interface AppBottomSheetProps
  extends Omit<
    BottomSheetContentProps,
    "bottomPadding" | "hideHeader" | "onAction" | "useGestureScrollView"
  > {
  dismissible?: boolean;
  dragDismissZone?: BottomSheetDragDismissZone;
  onDismiss: () => void;
  sheetGesturesEnabled?: boolean;
  visible: boolean;
}

export function AppBottomSheet({
  dismissible = true,
  dragDismissZone = "sheet",
  onDismiss,
  sheetGesturesEnabled = true,
  testID,
  visible,
  ...content
}: AppBottomSheetProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { colors, radii } = theme;

  if (dragDismissZone === "header") {
    return (
      <HeaderDraggableBottomSheet
        {...content}
        dismissible={dismissible}
        onDismiss={onDismiss}
        sheetGesturesEnabled={sheetGesturesEnabled}
        testID={testID}
        visible={visible}
      />
    );
  }

  if (!visible) {
    return null;
  }

  const handleDismiss = () => {
    if (dismissible) {
      onDismiss();
    }
  };

  return (
    <Modal
      animationType="slide"
      onRequestClose={handleDismiss}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{
          backgroundColor: `${colors.scrim}A3`,
          flex: 1,
          justifyContent: "flex-end",
        }}
      >
        <Pressable
          accessibilityElementsHidden
          importantForAccessibility="no"
          onPress={handleDismiss}
          style={{ flex: 1 }}
          testID={testID ? `${testID}-scrim` : undefined}
        />
        <View
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderTopLeftRadius: radii.sheet,
            borderTopRightRadius: radii.sheet,
            borderTopWidth: 1,
            width: "100%",
          }}
        >
          <View
            style={{
              alignItems: "center",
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
          <BottomSheetContent
            {...content}
            bottomPadding={resolveSheetBottomPadding(insets.bottom, theme)}
            testID={testID}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
