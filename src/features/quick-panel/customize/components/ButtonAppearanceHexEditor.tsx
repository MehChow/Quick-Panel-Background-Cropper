import { AppText, PairedActionFooter } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AccessibilityInfo,
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { useReducedMotionEnabled } from "../../shared/useReducedMotionEnabled";
import { ButtonAppearanceSwatch } from "./ButtonAppearanceSwatch";

const OPEN_DURATION_MS = 220;
const CLOSE_DURATION_MS = 180;

export interface ButtonAppearanceHexEditorProps {
  colorLabel: string;
  dismissRef?: React.RefObject<(() => void) | null>;
  error: string | null;
  hexText: string;
  isKeyboardVisible?: boolean;
  onCancel: () => void;
  onChangeText: (text: string) => void;
  onConfirm: () => void;
  previewColor: string;
}

export function ButtonAppearanceHexEditor({
  colorLabel,
  dismissRef,
  error,
  hexText,
  isKeyboardVisible = false,
  onCancel,
  onChangeText,
  onConfirm,
  previewColor,
}: ButtonAppearanceHexEditorProps) {
  const { t } = useTranslation();
  const { colors, isDark, radii, spacing, touch, typography } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reducedMotion = useReducedMotionEnabled();
  const reducedMotionRef = useRef(reducedMotion);
  const invalid = error !== null;

  const bottomPadding = isKeyboardVisible
    ? spacing.md
    : Math.max(touch.controlHeight, insets.bottom + spacing.md);
  const maxSheetHeight = Math.max(240, height - Math.max(insets.top, 24) - 16);
  const fallbackSlideOffset = Math.max(240, Math.round(height * 0.4));
  const initialOffscreenOffset = Math.max(240, Math.round(height));

  const [hasMeasured, setHasMeasured] = useState(false);
  const [reducedMotionResolved, setReducedMotionResolved] = useState<
    boolean | null
  >(null);
  const mountedRef = useRef(true);
  const closingRef = useRef(false);
  const enterStartedRef = useRef(false);
  const enterRafRef = useRef<number | null>(null);
  const sheetHeightRef = useRef(fallbackSlideOffset);
  const onCancelRef = useRef(onCancel);
  const translateY = useSharedValue(initialOffscreenOffset);
  const sheetOpacity = useSharedValue(0);
  const scrimOpacity = useSharedValue(0);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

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
  }, [scrimOpacity, translateY]);

  useEffect(() => {
    if (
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
    enterRafRef.current = requestAnimationFrame(() => {
      enterRafRef.current = null;
      if (!mountedRef.current || closingRef.current) return;
      scrimOpacity.set(
        withTiming(1, {
          duration: CLOSE_DURATION_MS,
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
    reducedMotion,
    reducedMotionResolved,
    scrimOpacity,
    sheetOpacity,
    translateY,
  ]);

  const closeWithAction = (action: () => void) => {
    if (closingRef.current || !mountedRef.current) return;
    closingRef.current = true;
    Keyboard.dismiss();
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

  useEffect(() => {
    if (!dismissRef) return;
    dismissRef.current = () => closeWithAction(() => onCancelRef.current());
    return () => {
      dismissRef.current = null;
    };
  });

  const handleCancel = () => {
    closeWithAction(onCancel);
  };

  const handleConfirm = () => {
    if (invalid) return;
    closeWithAction(onConfirm);
  };

  const scrimAnimatedStyle = useAnimatedStyle(() => ({
    opacity: scrimOpacity.get(),
  }));

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    opacity: sheetOpacity.get(),
    transform: [{ translateY: translateY.get() }],
  }));

  return (
    <View
      collapsable={false}
      style={[StyleSheet.absoluteFill, { justifyContent: "flex-end" }]}
      testID="appearance-hex-overlay"
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: isDark
              ? `${colors.scrim}8F`
              : `${colors.scrim}85`,
          },
          scrimAnimatedStyle,
        ]}
      >
        <Pressable
          accessibilityLabel={t("common.cancel")}
          onPress={handleCancel}
          style={{ flex: 1 }}
          testID="appearance-hex-backdrop"
        />
      </Animated.View>
      <KeyboardAvoidingView
        behavior="padding"
        pointerEvents="box-none"
        style={{ alignItems: "center", justifyContent: "flex-end", width: "100%" }}
        testID="appearance-hex-keyboard-avoider"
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
              elevation: 16,
              maxHeight: maxSheetHeight,
              maxWidth: 520,
              overflow: "hidden",
              shadowColor: colors.scrim,
              shadowOffset: { height: -6, width: 0 },
              shadowOpacity: isDark ? 0.35 : 0.15,
              shadowRadius: 16,
              width: "100%",
            },
            sheetAnimatedStyle,
          ]}
          testID="appearance-hex-editor"
        >
          <View style={{ alignItems: "center", paddingBottom: 10, paddingTop: 10 }}>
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
              gap: 10,
              paddingHorizontal: spacing.page,
            }}
          >
            <AppText tone="ink" variant="title" style={{ paddingBottom: 2 }}>
              {colorLabel}
            </AppText>

            <View
              style={{
                alignItems: "center",
                backgroundColor: colors.surfaceElevated,
                borderColor: invalid ? colors.error : colors.highlight,
                borderRadius: radii.action,
                borderWidth: 1.5,
                flexDirection: "row",
                gap: 10,
                minHeight: 56,
                paddingLeft: 14,
                paddingRight: invalid ? 6 : 14,
                width: "100%",
              }}
            >
              <ButtonAppearanceSwatch
                color={previewColor}
                size={24}
                testID="appearance-hex-swatch"
              />
              <AppText tone="muted" variant="caption" style={{ fontWeight: "600" }}>
                HEX
              </AppText>
              <TextInput
                accessibilityLabel={t("customize.buttonIdentifierHex")}
                autoCapitalize="characters"
                autoCorrect={false}
                autoFocus
                onChangeText={onChangeText}
                onSubmitEditing={handleConfirm}
                placeholder="#RRGGBB"
                placeholderTextColor={colors.muted}
                returnKeyType="done"
                selectionColor={invalid ? colors.error : colors.highlight}
                style={{
                  color: colors.ink,
                  flex: 1,
                  fontFamily: typography.bodyStrong.fontFamily,
                  fontSize: 18,
                  fontVariant: ["tabular-nums"],
                  fontWeight: "600",
                  minHeight: 48,
                  paddingVertical: 0,
                }}
                testID="button-identifier-hex-input"
                value={hexText}
              />
              {invalid ? (
                <View
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={{
                    alignItems: "center",
                    height: 48,
                    justifyContent: "center",
                    width: 48,
                  }}
                  testID="appearance-hex-error-icon"
                >
                  <Lucide color={colors.error} name="circle-alert" size={20} />
                </View>
              ) : null}
            </View>

            <AppText
              accessibilityRole={invalid ? "alert" : undefined}
              testID={invalid ? "appearance-hex-error" : "appearance-hex-helper"}
              tone={invalid ? "error" : "secondary"}
              variant="caption"
            >
              {invalid ? error : t("customize.appearanceHexHelper")}
            </AppText>
          </View>

          <View
            style={{
              paddingBottom: bottomPadding,
              paddingHorizontal: spacing.page,
              paddingTop: 16,
            }}
            testID="appearance-hex-footer"
          >
            <PairedActionFooter
              primaryAction={{
                disabled: invalid,
                label: t("common.confirm"),
                onPress: handleConfirm,
                testID: "appearance-hex-confirm",
              }}
              secondaryAction={{
                label: t("common.cancel"),
                onPress: handleCancel,
                testID: "appearance-hex-cancel",
              }}
              size="large"
            />
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}
