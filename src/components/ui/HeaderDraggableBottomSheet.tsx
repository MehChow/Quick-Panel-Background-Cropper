import { useAppTheme } from "@/theme";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  useWindowDimensions,
  View,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { AppText } from "./AppText";
import type { AppBottomSheetProps } from "./AppBottomSheet";
import {
  clampSheetDragOffset,
  computeSheetCloseDuration,
  computeSheetScrimOpacity,
  SHEET_OPEN_DURATION_MS,
  shouldDismissSheetDrag,
} from "./bottom-sheet-drag";
import { BottomSheetContent } from "./BottomSheetContent";
import { resolveSheetBottomPadding } from "./layout-metrics";
import { NativeOverlayContext } from "./NativeOverlayContext";
import { useReducedMotionEnabled } from "./useReducedMotionEnabled";

export type HeaderDraggableBottomSheetProps = Omit<
  AppBottomSheetProps,
  "dragDismissZone"
>;

export function HeaderDraggableBottomSheet({
  visible,
  ...props
}: HeaderDraggableBottomSheetProps) {
  return visible ? <PresentedHeaderSheet {...props} /> : null;
}

function PresentedHeaderSheet({
  body,
  dismissible = true,
  onDismiss,
  sheetGesturesEnabled = true,
  testID,
  title,
  ...content
}: Omit<HeaderDraggableBottomSheetProps, "visible">) {
  const theme = useAppTheme();
  const { colors, radii, spacing } = theme;
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reducedMotion = useReducedMotionEnabled();
  const reducedMotionRef = useRef(reducedMotion);

  const fallbackHeight = Math.max(320, Math.round(height * 0.65));
  const initialOffscreenOffset = Math.max(320, Math.round(height));
  const maxSheetHeight = Math.max(360, height - Math.max(insets.top, 24) - 16);
  const bottomPadding = resolveSheetBottomPadding(insets.bottom, theme);

  const [measuredHeight, setMeasuredHeight] = useState(fallbackHeight);
  const [hasMeasured, setHasMeasured] = useState(false);
  const [reducedMotionResolved, setReducedMotionResolved] = useState<boolean | null>(
    null,
  );
  const [dragDismissPending, setDragDismissPending] = useState(false);

  const mountedRef = useRef(true);
  const closingRef = useRef(false);
  const enterStartedRef = useRef(false);
  const enterRafRef = useRef<number | null>(null);
  const onDismissRef = useRef(onDismiss);
  const translateY = useSharedValue(initialOffscreenOffset);
  const sheetOpacity = useSharedValue(0);
  const scrimOpacity = useSharedValue(0);
  const sheetHeightSV = useSharedValue(measuredHeight);
  const isClosingSV = useSharedValue(dragDismissPending);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    mountedRef.current = true;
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
    translateY.set(sheetHeightSV.get());
    sheetOpacity.set(1);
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
          duration: SHEET_OPEN_DURATION_MS,
          easing: Easing.out(Easing.cubic),
        }),
      );
    });
  }, [
    hasMeasured,
    reducedMotion,
    reducedMotionResolved,
    scrimOpacity,
    sheetHeightSV,
    sheetOpacity,
    translateY,
  ]);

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

  const closeWithAction = (action: () => void) => {
    if (closingRef.current || !mountedRef.current) return;
    closingRef.current = true;
    isClosingSV.set(true);
    if (enterRafRef.current !== null) {
      cancelAnimationFrame(enterRafRef.current);
      enterRafRef.current = null;
    }
    cancelAnimation(translateY);
    cancelAnimation(scrimOpacity);

    const target = Math.max(sheetHeightSV.get(), fallbackHeight);
    if (reducedMotionRef.current) {
      translateY.set(target);
      scrimOpacity.set(0);
      action();
      return;
    }

    const duration = computeSheetCloseDuration(translateY.get(), target);
    let completed = false;
    const finish = () => {
      if (completed || !mountedRef.current) return;
      completed = true;
      action();
    };

    scrimOpacity.set(
      withTiming(0, {
        duration,
        easing: Easing.out(Easing.quad),
      }),
    );
    translateY.set(
      withTiming(
        target,
        {
          duration,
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
    if (!dragDismissPending) return;
    closeWithAction(onDismissRef.current);
  });

  const handleDismiss = () => {
    if (!dismissible) return;
    closeWithAction(onDismiss);
  };

  const headerPan = Gesture.Pan()
    .withTestId(
      testID ? `${testID}-drag-header-pan` : "bottom-sheet-drag-header-pan",
    )
    .enabled(dismissible && sheetGesturesEnabled && !dragDismissPending)
    .activeOffsetY(6)
    .onStart(() => {
      "worklet";
      if (isClosingSV.get()) return;
      cancelAnimation(translateY);
      cancelAnimation(scrimOpacity);
    })
    .onUpdate(({ translationY }) => {
      "worklet";
      if (isClosingSV.get()) return;
      const clamped = clampSheetDragOffset(translationY);
      translateY.set(clamped);
      scrimOpacity.set(computeSheetScrimOpacity(clamped, sheetHeightSV.get()));
    })
    .onEnd(({ translationY, velocityY }, success) => {
      "worklet";
      if (isClosingSV.get()) return;
      const sheetHeight = sheetHeightSV.get();
      if (
        success &&
        dismissible &&
        shouldDismissSheetDrag(translationY, velocityY, sheetHeight)
      ) {
        isClosingSV.set(true);
        scheduleOnRN(setDragDismissPending, true);
        return;
      }
      if (reducedMotion) {
        translateY.set(0);
        scrimOpacity.set(1);
        return;
      }
      scrimOpacity.set(
        withTiming(1, {
          duration: 180,
          easing: Easing.out(Easing.quad),
        }),
      );
      translateY.set(
        withSpring(0, {
          damping: 26,
          mass: 0.9,
          stiffness: 300,
        }),
      );
    });

  const scrimAnimatedStyle = useAnimatedStyle(() => ({
    opacity: scrimOpacity.get(),
  }));

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    opacity: sheetOpacity.get(),
    transform: [{ translateY: translateY.get() }],
  }));

  return (
    <Modal
      accessibilityViewIsModal
      animationType="none"
      navigationBarTranslucent
      onRequestClose={handleDismiss}
      statusBarTranslucent
      transparent
      visible
    >
      <GestureHandlerRootView style={{ flex: 1 }} unstable_forceActive>
        <View style={{ flex: 1, justifyContent: "flex-end" }}>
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
              accessibilityElementsHidden
              importantForAccessibility="no"
              onPress={handleDismiss}
              style={{ flex: 1 }}
              testID={testID ? `${testID}-scrim` : undefined}
            />
          </Animated.View>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            pointerEvents="box-none"
            style={{ justifyContent: "flex-end", width: "100%" }}
          >
            <Animated.View
              onLayout={({ nativeEvent }) => {
                const measured = nativeEvent.layout.height;
                if (measured > 0) {
                  setMeasuredHeight(measured);
                  sheetHeightSV.set(measured);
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
                  overflow: "hidden",
                  width: "100%",
                },
                sheetAnimatedStyle,
              ]}
              testID={testID}
            >
              <GestureDetector gesture={headerPan}>
                <View
                  collapsable={false}
                  style={{ width: "100%" }}
                  testID={testID ? `${testID}-drag-header` : undefined}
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
                  <View
                    style={{
                      gap: 6,
                      paddingBottom: spacing.comfortable,
                      paddingHorizontal: spacing.page,
                      paddingTop: spacing.sm,
                      width: "100%",
                    }}
                  >
                    <AppText tone="ink" variant="title">
                      {title}
                    </AppText>
                    {body ? (
                      <AppText tone="secondary" variant="body">
                        {body}
                      </AppText>
                    ) : null}
                  </View>
                </View>
              </GestureDetector>
              <NativeOverlayContext.Provider value>
                <BottomSheetContent
                  {...content}
                  body={body}
                  bottomPadding={bottomPadding}
                  hideHeader
                  onAction={closeWithAction}
                  title={title}
                  useGestureScrollView
                />
              </NativeOverlayContext.Provider>
            </Animated.View>
          </KeyboardAvoidingView>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}
