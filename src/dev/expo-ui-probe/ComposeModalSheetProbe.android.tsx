import type { QpbcTheme } from "@/theme";
import {
  Button as ComposeButton,
  Column,
  ModalBottomSheet,
  OutlinedButton,
  RNHostView,
  Row,
  Shape,
  Text as ComposeText,
} from "@expo/ui/jetpack-compose";
import {
  fillMaxWidth,
  height,
  imePadding,
  padding,
  testID as testIDModifier,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import { useState } from "react";
import type { ProbeCopy } from "./probe-copy";
import { ProbeGestureSlider } from "./ProbeGestureSlider";

interface ComposeModalSheetProbeProps {
  bottomInset: number;
  copy: ProbeCopy;
  isPresented: boolean;
  onDismiss: (source: "cancel" | "system" | "confirm") => void;
  onLog: (entry: string) => void;
  theme: QpbcTheme;
}

export function ComposeModalSheetProbe({
  bottomInset,
  copy,
  isPresented,
  onDismiss,
  onLog,
  theme,
}: ComposeModalSheetProbeProps) {
  const [opacity, setOpacity] = useState(72);
  if (!isPresented) {
    return null;
  }
  const { colors, radii, typography } = theme;
  const sans = typography.fontFamily.sans;
  const actionShape = Shape.RoundedCorner({
    cornerRadii: {
      bottomEnd: radii.action,
      bottomStart: radii.action,
      topEnd: radii.action,
      topStart: radii.action,
    },
  });

  return (
    <ModalBottomSheet
      containerColor={colors.surface}
      contentColor={colors.ink}
      onDismissRequest={() => onDismiss("system")}
      properties={{ shouldDismissOnBackPress: true, shouldDismissOnClickOutside: true }}
      scrimColor={`${colors.scrim}A3`}
      sheetGesturesEnabled={false}
      showDragHandle
      skipPartiallyExpanded
    >
      <Column
        modifiers={[
          fillMaxWidth(),
          imePadding(),
          padding(24, 8, 24, Math.max(24, bottomInset + 16)),
          testIDModifier("probe-compose-sheet"),
        ]}
        verticalArrangement={{ spacedBy: 14 }}
      >
        <ComposeText
          color={colors.ink}
          style={{ fontFamily: sans, fontSize: typography.title.fontSize, fontWeight: "700" }}
        >
          Compose ModalBottomSheet
        </ComposeText>
        <ComposeText
          color={colors.secondary}
          style={{ fontFamily: sans, fontSize: typography.caption.fontSize }}
        >
          {`sheetGesturesEnabled=false + imePadding() + weight(1) footer · InsetB:${Math.round(bottomInset)}dp`}
        </ComposeText>

        <RNHostView matchContents={{ vertical: true }} modifiers={[fillMaxWidth()]}>
          <ProbeGestureSlider
            label={copy.opacitySliderLabel}
            onChange={setOpacity}
            onCommit={(next) => {
              setOpacity(next);
              onLog(`compose-sheet-slider:commit:${next}`);
            }}
            theme={theme}
            value={opacity}
          />
        </RNHostView>

        <Row horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth()]}>
          <OutlinedButton
            colors={{ containerColor: colors.actionSecondary, contentColor: colors.ink }}
            modifiers={[weight(1), height(56), testIDModifier("probe-compose-sheet-cancel")]}
            onClick={() => onDismiss("cancel")}
            shape={actionShape}
          >
            <ComposeText
              color={colors.ink}
              style={{ fontFamily: sans, fontSize: typography.bodyStrong.fontSize, fontWeight: "600" }}
            >
              {copy.cancel}
            </ComposeText>
          </OutlinedButton>
          <ComposeButton
            colors={{ containerColor: colors.action, contentColor: colors.onAction }}
            modifiers={[weight(1), height(56), testIDModifier("probe-compose-sheet-confirm")]}
            onClick={() => onDismiss("confirm")}
            shape={actionShape}
          >
            <ComposeText
              color={colors.onAction}
              style={{ fontFamily: sans, fontSize: typography.bodyStrong.fontSize, fontWeight: "700" }}
            >
              {copy.confirm}
            </ComposeText>
          </ComposeButton>
        </Row>
      </Column>
    </ModalBottomSheet>
  );
}
