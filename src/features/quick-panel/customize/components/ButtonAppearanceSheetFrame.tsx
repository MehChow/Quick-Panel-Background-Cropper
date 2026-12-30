import { useAppTheme } from "@/theme";
import { type PropsWithChildren, type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  useWindowDimensions,
  View,
} from "react-native";
import { GestureHandlerRootView, ScrollView } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { NativeOverlayContext } from "@/components/ui";
import { useReducedMotionEnabled } from "../../shared/useReducedMotionEnabled";

import { AppearanceHeader, AppearanceFooter } from "./ButtonAppearanceSheetActions";

const OPEN_DURATION_MS = 240;
const CLOSE_DURATION_MS = 200;

interface ButtonAppearanceSheetFrameProps extends PropsWithChildren {
  confirmDisabled: boolean;
  fullScreenContent?: ReactNode;
  hideFullPreview?: boolean;
  isKeyboardVisible?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  onOpenFullPreview: () => void;
  onRequestClose: () => boolean | void;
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
  const reducedMotion = useReducedMotionEnabled();
  const reducedMotionRef = useRef(reducedMotion);
  const bottomPadding = isKeyboardVisible
    ? spacing.md
    : Math.max(touch.controlHeight, insets.bottom + spacing.md);
  const maxSheetHeight = Math.max(360, height - Math.max(insets.top, 24) - 16);
  const fallbackSlideOffset = Math.max(360, Math.round(height * 0.78));
  const initialOffscreenOffset = Math.max(360, Math.round(height));

  const [hasMeasured, setHasMeasured] = useState(false);
  const [reducedMotionResolved, setReducedMotionResolved] = useState<boolean | null>(
    null,
  );
  const mountedRef = useRef(true);
  const closingRef = useRef(false);
  const enterStartedRef = useRef(false);
  const enterRafRef = useRef<number | null>(null);
  const sheetHeightRef = useRef(fallbackSlideOffset);
  const translateY = useSharedValue(initialOffscreenOffset);
  const sheetOpacity = useSharedValue(0);
  const scrimOpacity = useSharedValue(0);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    if (reducedMotion && !closingRef.current) {
      enterStartedRef.current = true;
      if (enterRafRef.current !== null) {
        cancelAnimationFrame(enterRafRef.current);
        enterRafRef.current = null;
      }
      cancelAnimation(translateY);
      cancelAnimation(scrimOpacity);
      translateY.set(0);
      sheetOpacity.set(1);
      scrimOpacity.set(1);
    }
  }, [reducedMotion, scrimOpacity, sheetOpacity, translateY]);

  useEffect(() => {
    mountedRef.current = true;
    closingRef.current = false;
    let active = true;

    if (!open) {
      enterStartedRef.current = false;
      if (enterRafRef.current !== null) {
        cancelAnimationFrame(enterRafRef.current);
        enterRafRef.current = null;
      }
      translateY.set(initialOffscreenOffset);
      sheetOpacity.set(0);
      scrimOpacity.set(0);
      return () => {
        active = false;
        mountedRef.current = false;
      };
    }

    void AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((enabled) => {
        if (!active || !mountedRef.current || closingRef.current) return;
        reducedMotionRef.current = enabled;
        setReducedMotionResolved(enabled);
      });

    return () => {
      active = false;
      mountedRef.current = false;
      if (enterRafRef.current !== null) {
        cancelAnimationFrame(enterRafRef.current);
        enterRafRef.current = null;
      }
      cancelAnimation(translateY);
      cancelAnimation(scrimOpacity);
    };
  }, [initialOffscreenOffset, open, scrimOpacity, sheetOpacity, translateY]);

  useEffect(() => {
    if (
      !open ||
      !mountedRef.current ||
      closingRef.current ||
      enterStartedRef.current ||
      reducedMotionResolved === null
    ) {
      return;
    }
    if (reducedMotionResolved || reducedMotion) {
      enterStartedRef.current = true;
      cancelAnimation(translateY);
      cancelAnimation(scrimOpacity);
      translateY.set(0);
      sheetOpacity.set(1);
      scrimOpacity.set(1);
      return;
    }
    if (!hasMeasured) {
      return;
    }
    enterStartedRef.current = true;
    translateY.set(sheetHeightRef.current);
    sheetOpacity.set(1);
    // Start slide-up on the next frame after initial modal layout so
    // offscreen placement is committed before entrance animation begins.
    enterRafRef.current = requestAnimationFrame(() => {
      enterRafRef.current = null;
      if (!mountedRef.current || closingRef.current) return;
      scrimOpacity.set(
        withTiming(1, {
          duration: 200,
          easing: Easing.out(Easing.quad),
        }),
      );
      translateY.set(
        withTiming(0, {
          duration: OPEN_DURATION_MS,
          easing: Easing.out(Easing.cubic),
        }),
      );
    });
  }, [
    hasMeasured,
    open,
    reducedMotion,
    reducedMotionResolved,
    scrimOpacity,
    sheetOpacity,
    translateY,
  ]);

  const closeWithAction = (action: () => void) => {
    if (closingRef.current || !mountedRef.current) return;
    closingRef.current = true;
    if (enterRafRef.current !== null) {
      cancelAnimationFrame(enterRafRef.current);
      enterRafRef.current = null;
    }
    cancelAnimation(translateY);
    cancelAnimation(scrimOpacity);

    const target = Math.max(sheetHeightRef.current, fallbackSlideOffset);
    if (reducedMotionRef.current) {
      translateY.set(target);
      scrimOpacity.set(0);
      action();
      return;
    }

    let completed = false;
    const finish = () => {
      if (completed || !mountedRef.current) return;
      completed = true;
      action();
    };

    scrimOpacity.set(
      withTiming(0, {
        duration: CLOSE_DURATION_MS,
        easing: Easing.out(Easing.quad),
      }),
    );
    translateY.set(
      withTiming(
        target,
        {
          duration: CLOSE_DURATION_MS,
          easing: Easing.in(Easing.cubic),
        },
        () => {
          "worklet";
          scheduleOnRN(finish);
        },
      ),
    );
  };

  const scrimAnimatedStyle = useAnimatedStyle(() => ({
    opacity: scrimOpacity.get(),
  }));

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    opacity: sheetOpacity.get(),
    transform: [{ translateY: translateY.get() }],
  }));

  const normalContent = (
    <View
      collapsable={false}
      accessibilityElementsHidden={!!fullScreenContent}
      importantForAccessibility={fullScreenContent ? "no-hide-descendants" : "auto"}
      pointerEvents={fullScreenContent ? "none" : "auto"}
      style={fullScreenContent ? { display: "none" } : { flex: 1, justifyContent: "flex-end" }}
      testID="button-appearance-root"
    >
      <Animated.View
        style={[
          {
            backgroundColor: `${colors.scrim}A3`,
            bottom: 0,
            left: 0,
            position: "absolute",
            right: 0,
            top: 0,
          },
          scrimAnimatedStyle,
        ]}
      >
        <Pressable
          accessibilityLabel={t("customize.cancelButtonIdentifierAppearance")}
          onPress={() => closeWithAction(onCancel)}
          style={{ flex: 1 }}
          testID="button-appearance-backdrop"
        />
      </Animated.View>
      <KeyboardAvoidingView
        behavior="padding"
        pointerEvents="box-none"
        style={{ alignItems: "center", justifyContent: "flex-end", width: "100%" }}
        testID="button-appearance-keyboard-avoider"
      >
        <Animated.View
          onLayout={({ nativeEvent }) => {
            if (nativeEvent.layout.height > 0) {
              sheetHeightRef.current = nativeEvent.layout.height;
              if (!hasMeasured) {
                setHasMeasured(true);
              }
            }
          }}
          style={[
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderTopLeftRadius: radii.sheet,
              borderTopRightRadius: radii.sheet,
              borderTopWidth: 1,
              maxHeight: maxSheetHeight,
              maxWidth: 520,
              overflow: "hidden",
              width: "100%",
            },
            sheetAnimatedStyle,
          ]}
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
            onCancel={() => closeWithAction(onCancel)}
            onConfirm={() => closeWithAction(onConfirm)}
            onRestoreDefaults={onRestoreDefaults}
            onUndoDefaults={onUndoDefaults}
          />
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );

  return (
    <Modal
      accessibilityViewIsModal
      animationType="none"
      navigationBarTranslucent
      onRequestClose={() => {
        if (onRequestClose() === false) {
          closeWithAction(onCancel);
        }
      }}
      statusBarTranslucent
      transparent
      visible={open}
    >
      <NativeOverlayContext.Provider value>
        <GestureHandlerRootView style={{ flex: 1 }} unstable_forceActive>
          {/* Keep picker HSV and tab state alive across Full preview round trips. */}
          {normalContent}
          {fullScreenContent}
        </GestureHandlerRootView>
      </NativeOverlayContext.Provider>
    </Modal>
  );
}
