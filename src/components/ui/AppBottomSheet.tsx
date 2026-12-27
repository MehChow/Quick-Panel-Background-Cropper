import { useAppTheme } from "@/theme";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomSheetContent } from "./BottomSheetContent";
import { resolveSheetBottomPadding } from "./layout-metrics";

export interface AppBottomSheetProps {
  body?: string;
  children?: ReactNode;
  dismissible?: boolean;
  footer?: ReactNode;
  maxContentHeight?: number;
  onDismiss: () => void;
  scrollable?: boolean;
  scrollTestID?: string;
  sheetGesturesEnabled?: boolean;
  testID?: string;
  title: string;
  visible: boolean;
}

export function AppBottomSheet({
  body,
  children,
  dismissible = true,
  footer,
  maxContentHeight,
  onDismiss,
  scrollable = true,
  scrollTestID,
  testID,
  title,
  visible,
}: AppBottomSheetProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { colors, radii } = theme;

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
            body={body}
            bottomPadding={resolveSheetBottomPadding(insets.bottom, theme)}
            footer={footer}
            maxContentHeight={maxContentHeight}
            scrollable={scrollable}
            scrollTestID={scrollTestID}
            testID={testID}
            title={title}
          >
            {children}
          </BottomSheetContent>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
