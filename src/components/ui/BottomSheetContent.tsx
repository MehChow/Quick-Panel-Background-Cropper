import { useAppTheme } from "@/theme";
import type { ReactNode } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { ActionButton } from "./ActionButton";
import { AppText } from "./AppText";
import { PairedActionFooter, type FooterActionConfig } from "./PairedActionFooter";

interface SheetAction extends FooterActionConfig {
  onPress: () => void;
}

export interface BottomSheetContentProps {
  body?: string;
  bottomPadding: number;
  children?: ReactNode;
  maxContentHeight?: number;
  onAction?: (action: () => void) => void;
  primaryAction?: SheetAction;
  scrollable?: boolean;
  scrollTestID?: string;
  secondaryAction?: SheetAction;
  testID?: string;
  title: string;
}

export function BottomSheetContent({
  body,
  bottomPadding,
  children,
  maxContentHeight,
  onAction = (action) => action(),
  primaryAction,
  scrollable = true,
  scrollTestID,
  secondaryAction,
  testID,
  title,
}: BottomSheetContentProps) {
  const { spacing } = useAppTheme();
  const { height } = useWindowDimensions();
  const closingAction = (action: SheetAction) => ({
    ...action,
    onPress: () => {
      onAction(action.onPress);
    },
  });

  return (
    <View
      style={{
        gap: spacing.comfortable,
        paddingBottom: bottomPadding,
        paddingHorizontal: spacing.page,
        paddingTop: spacing.sm,
        width: "100%",
      }}
      testID={testID}
    >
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

      {children ? (
        scrollable ? (
          <ScrollView
            contentContainerStyle={{ gap: spacing.compact }}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
            style={{
              maxHeight: maxContentHeight ?? Math.max(140, Math.round(height * 0.45)),
              width: "100%",
            }}
            testID={scrollTestID}
          >
            {children}
          </ScrollView>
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
