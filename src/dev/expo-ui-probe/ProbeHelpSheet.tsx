import type { QpbcTheme } from "@/theme";
import { BottomSheet, Button, Column, Row, ScrollView, Text as NativeText } from "@expo/ui";
import type { ProbeCopy } from "./probe-copy";

interface ProbeHelpSheetProps {
  bottomInset: number;
  copy: ProbeCopy;
  isPresented: boolean;
  onDismiss: (source: "cta" | "system") => void;
  theme: QpbcTheme;
}

export function ProbeHelpSheet({
  bottomInset,
  copy,
  isPresented,
  onDismiss,
  theme,
}: ProbeHelpSheetProps) {
  const { colors, radii, typography } = theme;
  const sans = typography.fontFamily.sans;
  const rows = [
    { badge: copy.helpRecommended, id: "controls", summary: copy.helpControlsSummary, title: copy.helpControlsTitle },
    { badge: undefined, id: "buttons", summary: copy.helpButtonsSummary, title: copy.helpButtonsTitle },
    { badge: undefined, id: "combined", summary: copy.helpCombinedSummary, title: copy.helpCombinedTitle },
  ];

  return (
    <BottomSheet
      containerColor={colors.surface}
      contentColor={colors.ink}
      contentPadding={{ bottom: Math.max(24, bottomInset + 16), left: 24, right: 24, top: 8 }}
      isPresented={isPresented}
      onDismiss={() => onDismiss("system")}
      scrimColor={`${colors.scrim}A3`}
      shouldDismissOnBackPress
      shouldDismissOnClickOutside
      showDragIndicator
      testID="probe-help-sheet"
    >
      <Column spacing={16} style={{ width: "100%" }}>
        <Column spacing={6} style={{ width: "100%" }}>
          <NativeText
            textStyle={{ color: colors.ink, fontFamily: sans, fontSize: 22, fontWeight: "700", lineHeight: 28 }}
          >
            {copy.helpTitle}
          </NativeText>
          <NativeText textStyle={{ color: colors.secondary, fontFamily: sans, fontSize: 15, lineHeight: 20 }}>
            {copy.helpBody}
          </NativeText>
        </Column>

        <ScrollView style={{ height: 224, width: "100%" }}>
          <Column spacing={10} style={{ width: "100%" }}>
            {rows.map((row) => (
              <Column
                key={row.id}
                spacing={4}
                style={{
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.border,
                  borderRadius: radii.action,
                  borderWidth: 1,
                  padding: 14,
                  width: "100%",
                }}
              >
                <Row alignment="center" spacing={8} style={{ width: "100%" }}>
                  <NativeText
                    textStyle={{ color: colors.ink, fontFamily: sans, fontSize: 15, fontWeight: "600" }}
                  >
                    {row.title}
                  </NativeText>
                  {row.badge ? (
                    <NativeText
                      style={{
                        backgroundColor: colors.surfaceActive,
                        borderRadius: radii.full,
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                      }}
                      textStyle={{ color: colors.highlight, fontFamily: sans, fontSize: 12, fontWeight: "600" }}
                    >
                      {row.badge}
                    </NativeText>
                  ) : null}
                </Row>
                <NativeText textStyle={{ color: colors.secondary, fontFamily: sans, fontSize: 13, lineHeight: 18 }}>
                  {row.summary}
                </NativeText>
              </Column>
            ))}
            <NativeText textStyle={{ color: colors.muted, fontFamily: sans, fontSize: 13 }}>
              {copy.helpSeparateNote}
            </NativeText>
          </Column>
        </ScrollView>

        <Button
          label={copy.gotIt}
          onPress={() => onDismiss("cta")}
          style={{ borderRadius: radii.action, height: 56, width: "100%" }}
          testID="probe-help-sheet-got-it"
          variant="filled"
        />
      </Column>
    </BottomSheet>
  );
}
