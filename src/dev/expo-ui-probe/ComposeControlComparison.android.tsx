import { NativeSurfaceHost, type QpbcTheme } from "@/theme";
import {
  Button as ComposeButton,
  Column as ComposeColumn,
  Row as ComposeRow,
  Shape,
  Slider as ComposeSlider,
  Switch as ComposeSwitch,
  Text as ComposeText,
} from "@expo/ui/jetpack-compose";
import {
  fillMaxWidth,
  height,
  padding,
  testID as testIDModifier,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import { useState } from "react";
import { Text, View } from "react-native";
import type { ProbeCopy } from "./probe-copy";

interface ComposeControlComparisonProps {
  copy: ProbeCopy;
  onLog: (entry: string) => void;
  theme: QpbcTheme;
}

export function ComposeControlComparison({ copy, onLog, theme }: ComposeControlComparisonProps) {
  const { colors, radii, spacing, typography } = theme;
  const [composeToggle, setComposeToggle] = useState(true);
  const [composeSliderValue, setComposeSliderValue] = useState(78);
  const [commitCount, setCommitCount] = useState(0);
  const actionShape = Shape.RoundedCorner({
    cornerRadii: {
      bottomEnd: radii.action,
      bottomStart: radii.action,
      topEnd: radii.action,
      topStart: radii.action,
    },
  });

  return (
    <View
      style={{
        borderColor: colors.border,
        borderTopWidth: 1,
        gap: spacing.sm,
        paddingTop: spacing.compact,
      }}
      testID="probe-compose-comparison"
    >
      <Text style={[typography.micro, { color: colors.highlight }]}>
        JETPACK COMPOSE ESCAPE HATCH COMPARISON
      </Text>
      <Text style={[typography.caption, { color: colors.muted }]}>
        {`Intensity ${Math.round(composeSliderValue)}% · Final commits: ${commitCount}`}
      </Text>

      <NativeSurfaceHost matchContents={{ vertical: true }} style={{ width: "100%" }}>
        <ComposeColumn modifiers={[fillMaxWidth()]} verticalArrangement={{ spacedBy: 10 }}>
          <ComposeButton
            colors={{
              containerColor: colors.action,
              contentColor: colors.onAction,
              disabledContainerColor: `${colors.action}73`,
              disabledContentColor: `${colors.onAction}73`,
            }}
            modifiers={[fillMaxWidth(), height(56), testIDModifier("probe-compose-primary-btn")]}
            onClick={() => onLog("compose-button:primary")}
            shape={actionShape}
          >
            <ComposeText
              color={colors.onAction}
              style={{
                fontFamily: typography.fontFamily.sans,
                fontSize: typography.action.fontSize,
                fontWeight: "700",
              }}
            >
              {`${copy.continueAction} (16dp)`}
            </ComposeText>
          </ComposeButton>

          <ComposeRow
            horizontalArrangement={{ spacedBy: 10 }}
            modifiers={[fillMaxWidth(), padding(0, 2, 0, 2)]}
            verticalAlignment="center"
          >
            <ComposeText
              color={colors.ink}
              modifiers={[weight(1)]}
              style={{
                fontFamily: typography.fontFamily.sans,
                fontSize: typography.body.fontSize,
                fontWeight: "500",
              }}
            >
              {`${copy.toggleLabel} (Highlight)`}
            </ComposeText>
            <ComposeSwitch
              colors={{
                checkedThumbColor: colors.onAction,
                checkedTrackColor: colors.highlight,
                uncheckedBorderColor: colors.borderStrong,
                uncheckedThumbColor: colors.secondary,
                uncheckedTrackColor: colors.surfaceActive,
              }}
              modifiers={[testIDModifier("probe-compose-switch")]}
              onCheckedChange={(next) => {
                setComposeToggle(next);
                onLog(`compose-switch:${next}`);
              }}
              value={composeToggle}
            />
          </ComposeRow>

          <ComposeSlider
            colors={{
              activeTrackColor: colors.highlight,
              inactiveTrackColor: colors.canvas,
              thumbColor: colors.action,
            }}
            max={100}
            min={0}
            modifiers={[fillMaxWidth(), testIDModifier("probe-compose-slider")]}
            onValueChange={(next) => setComposeSliderValue(Math.round(next))}
            onValueChangeFinished={() => {
              setCommitCount((count) => count + 1);
              onLog(`compose-slider:commit:${Math.round(composeSliderValue)}`);
            }}
            value={composeSliderValue}
          />
        </ComposeColumn>
      </NativeSurfaceHost>
    </View>
  );
}
