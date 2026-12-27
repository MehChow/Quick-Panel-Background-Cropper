import { AppText, PairedActionFooter } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import type { PropsWithChildren, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  useWindowDimensions,
  View,
} from "react-native";
import { GestureHandlerRootView, ScrollView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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
          <View style={{ alignItems: "center", paddingBottom: 4, paddingTop: 10 }}>
            <View
              style={{
                backgroundColor: colors.borderStrong,
                borderRadius: radii.full,
                height: 4,
                width: 40,
              }}
            />
          </View>
          <View
            style={{
              alignItems: "center",
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              justifyContent: "space-between",
              paddingBottom: 10,
              paddingHorizontal: spacing.page,
              paddingTop: 4,
            }}
          >
            <View style={{ flexShrink: 1 }}>
              <AppText tone="ink" variant="title">
                {t("customize.appearanceRowTitle")}
              </AppText>
              <AppText tone="muted" variant="caption">
                {t("customize.appearanceAllButtons")}
              </AppText>
            </View>
            {!hideFullPreview ? (
              <Pressable
                accessibilityHint={t("customize.buttonAppearanceOverallPreviewHint")}
                accessibilityLabel={t("customize.appearanceFullPreview")}
                accessibilityRole="button"
                onPress={() => {
                  Keyboard.dismiss();
                  onOpenFullPreview();
                }}
                style={({ pressed }) => ({
                  alignItems: "center",
                  flexDirection: "row",
                  gap: 6,
                  minHeight: 48,
                  opacity: pressed ? 0.65 : 1,
                  paddingHorizontal: 8,
                })}
                testID="button-appearance-full-preview"
              >
                <Lucide color={colors.highlight} name="maximize-2" size={16} />
                <AppText tone="highlight" variant="bodyStrong">
                  {t("customize.appearanceFullPreview")}
                </AppText>
              </Pressable>
            ) : null}
          </View>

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

          <View
            style={{
              gap: 8,
              paddingBottom: bottomPadding,
              paddingHorizontal: spacing.page,
              paddingTop: 4,
            }}
            testID="button-appearance-footer"
          >
            <Pressable
              accessibilityRole="button"
              onPress={onRestoreDefaults}
              style={({ pressed }) => ({
                alignItems: "center",
                flexDirection: "row",
                gap: 8,
                justifyContent: "center",
                minHeight: 44,
                opacity: pressed ? 0.65 : 1,
              })}
              testID="appearance-restore-defaults"
            >
              <Lucide color={colors.secondary} name="rotate-ccw" size={16} />
              <AppText tone="secondary" variant="bodyStrong">
                {t("customize.appearanceRestoreDefaults")}
              </AppText>
            </Pressable>
            <PairedActionFooter
              primaryAction={{
                disabled: confirmDisabled,
                label: t("common.confirm"),
                onPress: onConfirm,
                testID: "button-appearance-confirm",
              }}
              secondaryAction={{
                label: t("common.cancel"),
                onPress: onCancel,
                testID: "button-appearance-cancel",
              }}
              size="large"
            />
          </View>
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
