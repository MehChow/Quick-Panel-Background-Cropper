import { useAppTheme } from "@/theme";
import { type ReactNode, useRef, useState } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { ScrollView as GestureScrollView } from "react-native-gesture-handler";
import { ActionButton } from "./ActionButton";
import { AppText } from "./AppText";
import {
  BottomSheetScrollLockContext,
  type BottomSheetScrollLockController,
} from "./BottomSheetScrollLockContext";
import { PairedActionFooter, type FooterActionConfig } from "./PairedActionFooter";

interface SheetAction extends FooterActionConfig {
  onPress: () => void;
}

export interface BottomSheetContentProps {
  body?: string;
  bottomPadding: number;
  children?: ReactNode;
  hideHeader?: boolean;
  maxContentHeight?: number;
  onAction?: (action: () => void) => void;
  primaryAction?: SheetAction;
  scrollable?: boolean;
  scrollTestID?: string;
  secondaryAction?: SheetAction;
  testID?: string;
  title: string;
  useGestureScrollView?: boolean;
}

export function BottomSheetContent({
  body,
  bottomPadding,
  children,
  hideHeader = false,
  maxContentHeight,
  onAction = (action) => action(),
  primaryAction,
  scrollable = true,
  scrollTestID,
  secondaryAction,
  testID,
  title,
  useGestureScrollView = false,
}: BottomSheetContentProps) {
  const { spacing } = useAppTheme();
  const { height } = useWindowDimensions();
  const [scrollLocked, setScrollLocked] = useState(false);
  const lockCountRef = useRef(0);
  const scrollLockController: BottomSheetScrollLockController = {
    acquire: () => {
      lockCountRef.current += 1;
      if (lockCountRef.current === 1) {
        setScrollLocked(true);
      }
    },
    release: () => {
      if (lockCountRef.current === 0) return;
      lockCountRef.current -= 1;
      if (lockCountRef.current === 0) {
        setScrollLocked(false);
      }
    },
  };
  const closingAction = (action: SheetAction) => ({
    ...action,
    onPress: () => {
      onAction(action.onPress);
    },
  });
  const ScrollComponent = useGestureScrollView ? GestureScrollView : ScrollView;

  return (
    <View
      style={{
        gap: spacing.comfortable,
        paddingBottom: bottomPadding,
        paddingHorizontal: spacing.page,
        paddingTop: hideHeader ? 0 : spacing.sm,
        width: "100%",
      }}
      testID={testID}
    >
      {hideHeader ? null : (
        <View style={{ gap: 6, width: "100%" }}>
          <AppText tone="ink" variant="title">
            {title}
          </AppText>
          {body ? (
            <AppText tone="secondary" variant="body">
              {body}
            </AppText>
          ) : null}
        </View>
      )}

      {children ? (
        scrollable ? (
          <BottomSheetScrollLockContext.Provider value={scrollLockController}>
            <ScrollComponent
              contentContainerStyle={{ gap: spacing.compact }}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              scrollEnabled={!scrollLocked}
              showsVerticalScrollIndicator={false}
              style={{
                maxHeight: maxContentHeight ?? Math.max(140, Math.round(height * 0.45)),
                width: "100%",
              }}
              testID={scrollTestID}
            >
              {children}
            </ScrollComponent>
          </BottomSheetScrollLockContext.Provider>
        ) : (
          <View style={{ gap: spacing.compact, width: "100%" }} testID={scrollTestID}>
            {children}
          </View>
        )
      ) : null}

      {primaryAction ? (
        <View style={{ width: "100%" }}>
          {secondaryAction ? (
            <PairedActionFooter
              primaryAction={closingAction(primaryAction)}
              secondaryAction={closingAction(secondaryAction)}
              size="large"
            />
          ) : (
            <ActionButton {...closingAction(primaryAction)} fullWidth />
          )}
        </View>
      ) : null}
    </View>
  );
}
