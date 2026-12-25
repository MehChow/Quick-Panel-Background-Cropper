import type { QpbcTheme } from "@/theme";
import {
  BasicAlertDialog,
  Column,
  LinearProgressIndicator,
  Row,
  Surface,
  Text as ComposeText,
} from "@expo/ui/jetpack-compose";
import {
  border,
  clip,
  fillMaxWidth,
  height,
  padding,
  paddingAll,
  Shapes,
  testID as testIDModifier,
  weight,
  width,
} from "@expo/ui/jetpack-compose/modifiers";
import type { ProbeCopy } from "./probe-copy";

interface ComposeDialogProbeProps {
  copy: ProbeCopy;
  dialogWidth: number;
  isPresented: boolean;
  onBlockedDismissAttempt: () => void;
  progress: number;
  remainingSeconds: number;
  theme: QpbcTheme;
}

export function ComposeDialogProbe({
  copy,
  dialogWidth,
  isPresented,
  onBlockedDismissAttempt,
  progress,
  remainingSeconds,
  theme,
}: ComposeDialogProbeProps) {
  if (!isPresented) {
    return null;
  }
  const { colors, radii, typography } = theme;
  const sans = typography.fontFamily.sans;

  return (
    <BasicAlertDialog
      onDismissRequest={onBlockedDismissAttempt}
      properties={{
        decorFitsSystemWindows: true,
        dismissOnBackPress: false,
        dismissOnClickOutside: false,
        usePlatformDefaultWidth: false,
      }}
    >
      <Surface
        color={colors.surface}
        contentColor={colors.ink}
        modifiers={[
          width(dialogWidth),
          clip(Shapes.RoundedCorner(radii.sheet)),
          border(1, colors.border),
          testIDModifier("probe-download-dialog"),
        ]}
      >
        <Column modifiers={[fillMaxWidth(), paddingAll(24)]} verticalArrangement={{ spacedBy: 18 }}>
          <Column modifiers={[fillMaxWidth()]} verticalArrangement={{ spacedBy: 8 }}>
            <ComposeText
              color={colors.ink}
              style={{
                fontFamily: sans,
                fontSize: typography.title.fontSize,
                fontWeight: "700",
                lineHeight: typography.title.lineHeight,
              }}
            >
              {copy.downloadTitle}
            </ComposeText>
            <ComposeText
              color={colors.secondary}
              style={{ fontFamily: sans, fontSize: typography.body.fontSize, lineHeight: 20 }}
            >
              {copy.downloadBody}
            </ComposeText>
          </Column>

          <Surface
            color={colors.surfaceElevated}
            contentColor={colors.ink}
            modifiers={[
              fillMaxWidth(),
              clip(Shapes.RoundedCorner(radii.action)),
              border(1, colors.border),
            ]}
          >
            <Column modifiers={[fillMaxWidth(), paddingAll(16)]} verticalArrangement={{ spacedBy: 10 }}>
              <Row modifiers={[fillMaxWidth()]} verticalAlignment="center">
                <ComposeText
                  color={colors.secondary}
                  modifiers={[weight(1)]}
                  style={{ fontFamily: sans, fontSize: typography.caption.fontSize, fontWeight: "500" }}
                >
                  {copy.downloadProgressLabel}
                </ComposeText>
                <ComposeText
                  color={colors.highlight}
                  style={{ fontFamily: sans, fontSize: typography.caption.fontSize, fontWeight: "600" }}
                >
                  {`${Math.round(progress * 100)}%`}
                </ComposeText>
              </Row>
              <LinearProgressIndicator
                color={colors.highlight}
                modifiers={[fillMaxWidth(), height(6)]}
                progress={progress}
                strokeCap="round"
                trackColor={colors.surfaceActive}
              />
            </Column>
          </Surface>

          <ComposeText
            color={colors.muted}
            modifiers={[padding(0, 2, 0, 0)]}
            style={{ fontFamily: sans, fontSize: typography.micro.fontSize }}
          >
            {`Non-dismissible (Back & scrim blocked) · auto-finish in ${remainingSeconds}s`}
          </ComposeText>
        </Column>
      </Surface>
    </BasicAlertDialog>
  );
}
