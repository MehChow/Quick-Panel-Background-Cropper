import type { QpbcTheme } from "@/theme";
import { BottomSheet, Button, Column, RNHostView, Row, Text as NativeText, useNativeState } from "@expo/ui";
import { isValidHexColor } from "./probe-catalog-data";
import type { ProbeCopy, ProbeLocale } from "./probe-copy";
import { ProbeGestureSlider } from "./ProbeGestureSlider";
import { ProbeSheetCatalogList } from "./ProbeSheetCatalogList";
import { ProbeSheetHexField } from "./ProbeSheetHexField";
import { useInteractiveSheetState } from "./useInteractiveSheetState";

interface ProbeInteractiveSheetProps {
  bottomInset: number;
  copy: ProbeCopy;
  isPresented: boolean;
  locale: ProbeLocale;
  onConfirm: (payload: { hex: string; opacity: number; selectedId: string }) => void;
  onDismiss: (source: "cancel" | "system" | "external") => void;
  onLog: (entry: string) => void;
  theme: QpbcTheme;
}

export function ProbeInteractiveSheet({
  bottomInset, copy, isPresented, locale, onConfirm, onDismiss, onLog, theme,
}: ProbeInteractiveSheetProps) {
  const { colors, radii, typography } = theme;
  const sans = typography.fontFamily.sans;
  const hexState = useNativeState("#7E5BA8");
  const sheet = useInteractiveSheetState(isPresented, () => onDismiss("external"), onLog);
  const hexValid = isValidHexColor(sheet.hexText);

  return (
    <BottomSheet
      containerColor={colors.surface}
      contentColor={colors.ink}
      contentPadding={{ bottom: Math.max(20, bottomInset + 12), left: 24, right: 24, top: 8 }}
      isPresented={isPresented}
      onDismiss={() => {
        sheet.setExternalPending(false);
        onDismiss("system");
      }}
      scrimColor={`${colors.scrim}A3`}
      shouldDismissOnBackPress
      shouldDismissOnClickOutside
      showDragIndicator
      snapPoints={["full"]}
      testID="probe-interactive-sheet"
    >
      <Column spacing={10} style={{ width: "100%" }}>
        <Column spacing={4} style={{ width: "100%" }}>
          <NativeText textStyle={{ color: colors.ink, fontFamily: sans, fontSize: 22, fontWeight: "700" }}>
            {copy.sheetTitle}
          </NativeText>
          <NativeText textStyle={{ color: colors.secondary, fontFamily: sans, fontSize: 13 }}>
            {`IME: ${sheet.keyboardHeight}dp · InsetB: ${Math.round(bottomInset)}dp · ${sheet.selectedId}`}
          </NativeText>
        </Column>

        <Column style={{ borderColor: colors.border, borderRadius: radii.action, borderWidth: 1, height: 152, width: "100%" }}>
          <ProbeSheetCatalogList
            locale={locale}
            onSelect={(id) => {
              sheet.setSelectedId(id);
              onLog(`sheet-list:${id}`);
            }}
            selectedId={sheet.selectedId}
            theme={theme}
          />
        </Column>

        <ProbeSheetHexField
          copy={copy}
          hexState={hexState}
          hexValid={hexValid}
          onChange={(normalized) => {
            sheet.setHexText(normalized);
            onLog(`sheet-hex:${normalized}`);
          }}
          onFocus={() => onLog("sheet-hex:focus")}
          theme={theme}
        />

        <RNHostView matchContents={{ vertical: true }} style={{ width: "100%" }}>
          <ProbeGestureSlider
            label={copy.opacitySliderLabel}
            onChange={sheet.setOpacity}
            onCommit={(next) => {
              sheet.setOpacity(next);
              onLog(`sheet-gesture-slider:commit:${next}`);
            }}
            theme={theme}
            value={sheet.opacity}
          />
        </RNHostView>

        <Button
          label={sheet.externalPending ? `${copy.externalDismissAction}…` : copy.externalDismissAction}
          onPress={() => {
            sheet.setExternalPending(true);
            onLog("sheet-external-dismiss:scheduled");
          }}
          style={{ height: 44, width: "100%" }}
          testID="probe-sheet-external-dismiss"
          variant="text"
        />

        <Row spacing={12} style={{ width: "100%" }}>
          <Button
            label={copy.cancel}
            onPress={() => {
              sheet.setExternalPending(false);
              onDismiss("cancel");
            }}
            style={{ borderRadius: radii.action, height: 56, width: "48%" }}
            testID="probe-sheet-cancel"
            variant="outlined"
          />
          <Button
            disabled={!hexValid}
            label={copy.confirm}
            onPress={() => {
              sheet.setExternalPending(false);
              onConfirm({ hex: sheet.hexText, opacity: sheet.opacity, selectedId: sheet.selectedId });
            }}
            style={{ borderRadius: radii.action, height: 56, width: "48%" }}
            testID="probe-sheet-confirm"
            variant="filled"
          />
        </Row>
      </Column>
    </BottomSheet>
  );
}
