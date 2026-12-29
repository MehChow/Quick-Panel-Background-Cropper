import { useAppTheme } from "@/theme";
import type { PropsWithChildren, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  useWindowDimensions,
  View,
} from "react-native";
import { GestureHandlerRootView, ScrollView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppearanceHeader, AppearanceFooter } from "./ButtonAppearanceSheetActions";

interface ButtonAppearanceSheetFrameProps extends PropsWithChildren {
  confirmDisabled: boolean;
  fullScreenContent?: ReactNode;
  hideFullPreview?: boolean;
  isKeyboardVisible?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  onOpenFullPreview: () => void;
  onRequestClose: () => void;
  onRestoreDefaults: () => void;
  onUndoDefaults?: () => void;
  open: boolean;
  scrollEnabled: boolean;
}

export function ButtonAppearanceSheetFrame({
  children,
  confirmDisabled,
  fullScreenContent,
  hideFullPreview = false,
  isKeyboardVisible = false,
  onCancel,
  onConfirm,
  onOpenFullPreview,
  onRequestClose,
  onRestoreDefaults,
  onUndoDefaults,
  open,
  scrollEnabled,
}: ButtonAppearanceSheetFrameProps) {
  const { t } = useTranslation();
  const { colors, radii, spacing, touch } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const bottomPadding = isKeyboardVisible
    ? spacing.md
    : Math.max(touch.controlHeight, insets.bottom + spacing.md);
  const maxSheetHeight = Math.max(360, height - Math.max(insets.top, 24) - 16);

  const normalContent = (
    <View
      collapsable={false}
      accessibilityElementsHidden={!!fullScreenContent}
      importantForAccessibility={fullScreenContent ? "no-hide-descendants" : "auto"}
      pointerEvents={fullScreenContent ? "none" : "auto"}
      style={fullScreenContent ? { display: "none" } : { flex: 1, justifyContent: "flex-end" }}
      testID="button-appearance-root"
    >
      <Pressable
        accessibilityLabel={t("customize.cancelButtonIdentifierAppearance")}
        onPress={onCancel}
        style={{
          backgroundColor: `${colors.scrim}A3`,
          bottom: 0,
          left: 0,
          position: "absolute",
          right: 0,
          top: 0,
        }}
        testID="button-appearance-backdrop"
      />
      <KeyboardAvoidingView
        behavior="padding"
        pointerEvents="box-none"
        style={{ alignItems: "center", justifyContent: "flex-end", width: "100%" }}
        testID="button-appearance-keyboard-avoider"
      >
        <View
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderTopLeftRadius: radii.sheet,
            borderTopRightRadius: radii.sheet,
            borderTopWidth: 1,
            maxHeight: maxSheetHeight,
            maxWidth: 520,
            overflow: "hidden",
            width: "100%",
          }}
          testID="button-appearance-sheet"
        >
          <AppearanceHeader hideFullPreview={hideFullPreview} onOpenFullPreview={onOpenFullPreview} />
          <ScrollView
            contentContainerStyle={{
              gap: 14,
              paddingBottom: 10,
              paddingHorizontal: spacing.page,
            }}
            keyboardShouldPersistTaps="handled"
            scrollEnabled={scrollEnabled}
            showsVerticalScrollIndicator={false}
            testID="button-appearance-scroll"
          >
            {children}
          </ScrollView>

          <AppearanceFooter
            bottomPadding={bottomPadding}
            confirmDisabled={confirmDisabled}
            onCancel={onCancel}
            onConfirm={onConfirm}
            onRestoreDefaults={onRestoreDefaults}
            onUndoDefaults={onUndoDefaults}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );

  return (
    <Modal
      accessibilityViewIsModal
      animationType="fade"
      navigationBarTranslucent
      onRequestClose={onRequestClose}
      statusBarTranslucent
      transparent
      visible={open}
    >
      <GestureHandlerRootView style={{ flex: 1 }} unstable_forceActive>
        {/* Keep picker HSV and tab state alive across Full preview round trips. */}
        {normalContent}
        {fullScreenContent}
      </GestureHandlerRootView>
    </Modal>
  );
}
