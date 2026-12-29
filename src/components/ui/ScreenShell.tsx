import { useAppTheme } from "@/theme";
import { type ReactNode, useEffect } from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { resolveMaxContentWidth } from "./layout-metrics";
import { useKeyboardVisible } from "./useKeyboardVisible";

export interface ScreenShellProps {
  avoidKeyboard?: boolean;
  centerContent?: boolean;
  children: ReactNode;
  contentGap?: number;
  contentStyle?: ViewStyle;
  footer?: ReactNode;
  footerTestID?: string;
  header?: ReactNode;
  horizontalInset?: number;
  onBackPress?: () => boolean;
  scrollable?: boolean;
  scrollTestID?: string;
  simulatedWidth?: number;
  testID?: string;
  useSafeArea?: boolean;
}

export function ScreenShell({
  avoidKeyboard = true,
  centerContent = true,
  children,
  contentGap,
  contentStyle,
  footer,
  footerTestID,
  header,
  horizontalInset,
  onBackPress,
  scrollable = true,
  scrollTestID,
  simulatedWidth,
  testID,
  useSafeArea = true,
}: ScreenShellProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const effectiveWidth = simulatedWidth ?? windowWidth;
  const insetX = horizontalInset ?? theme.spacing.page;
  const maxContentWidth = resolveMaxContentWidth(effectiveWidth, theme);
  const keyboardVisible = useKeyboardVisible();
  const paddingTop = useSafeArea ? insets.top + theme.spacing.sm : theme.spacing.sm;
  const paddingBottom =
    avoidKeyboard && keyboardVisible
      ? theme.spacing.md
      : useSafeArea
        ? Math.max(theme.touch.controlHeight, insets.bottom + theme.spacing.md)
        : theme.spacing.md;

  useEffect(() => {
    if (!onBackPress) {
      return;
    }

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      onBackPress,
    );
    return () => subscription.remove();
  }, [onBackPress]);

  const columnStyle: ViewStyle = {
    alignSelf: "center",
    maxWidth: maxContentWidth,
    width: "100%",
  };

  const middleContent = scrollable ? (
    <ScrollView
      contentContainerStyle={[
        {
          flexGrow: 1,
          gap: contentGap ?? theme.spacing.comfortable,
          justifyContent: centerContent ? "center" : "flex-start",
          paddingVertical: theme.spacing.md,
        },
        columnStyle,
        contentStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      style={{ flex: 1 }}
      testID={scrollTestID}
    >
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        {
          flex: 1,
          gap: contentGap ?? theme.spacing.comfortable,
          justifyContent: centerContent ? "center" : "flex-start",
          paddingVertical: theme.spacing.md,
        },
        columnStyle,
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  const body = (
    <View
      style={{
        flex: 1,
        paddingBottom,
        paddingHorizontal: insetX,
        paddingTop,
      }}
      testID={testID}
    >
      {header ? <View style={columnStyle}>{header}</View> : null}
      <View style={{ flex: 1, minHeight: 0 }}>{middleContent}</View>
      {footer ? (
        <View style={[columnStyle, { paddingTop: theme.spacing.compact }]} testID={footerTestID}>
          {footer}
        </View>
      ) : null}
    </View>
  );

  if (!avoidKeyboard) {
    return body;
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      {body}
    </KeyboardAvoidingView>
  );
}
