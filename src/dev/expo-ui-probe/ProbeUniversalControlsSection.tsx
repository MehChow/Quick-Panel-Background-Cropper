import { NativeSurfaceHost, type QpbcTheme } from "@/theme";
import { Button, Column, Row, Slider, Switch, Text as NativeText, TextInput, useNativeState } from "@expo/ui";
import { useState } from "react";
import { Text, View } from "react-native";
import { ComposeControlComparison } from "./ComposeControlComparison";
import type { ProbeCopy } from "./probe-copy";

interface ProbeUniversalControlsSectionProps {
  copy: ProbeCopy;
  onLog: (entry: string) => void;
  theme: QpbcTheme;
}

export function ProbeUniversalControlsSection({ copy, onLog, theme }: ProbeUniversalControlsSectionProps) {
  const { colors, radii, spacing, typography } = theme;
  const searchState = useNativeState("");
  const [searchEcho, setSearchEcho] = useState("");
  const [toggleOn, setToggleOn] = useState(true);
  const [snapStop, setSnapStop] = useState(1);
  const [pressCount, setPressCount] = useState(0);
  const [disabledCount, setDisabledCount] = useState(0);

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderRadius: radii.large,
        borderWidth: 1,
        gap: spacing.compact,
        padding: spacing.md,
      }}
      testID="probe-universal-controls"
    >
      <Text style={[typography.section, { color: colors.ink }]}>01 · Universal @expo/ui Controls</Text>
      <Text style={[typography.caption, { color: colors.secondary }]}>
        {`Presses: ${pressCount} · Disabled: ${disabledCount} · Text: "${searchEcho || "(empty)"}" · Snap: ${copy.snapStops[snapStop]}`}
      </Text>

      <NativeSurfaceHost matchContents={{ vertical: true }} style={{ width: "100%" }}>
        <Column spacing={12} style={{ width: "100%" }}>
          <Button
            label={copy.continueAction}
            onPress={() => {
              setPressCount((count) => count + 1);
              onLog("universal-button:filled");
            }}
            style={{ borderRadius: radii.action, height: 56, width: "100%" }}
            testID="probe-universal-primary-btn"
            variant="filled"
          />
          <Button
            disabled
            label={copy.disabledAction}
            onPress={() => setDisabledCount((count) => count + 1)}
            style={{ borderRadius: radii.action, height: 48, width: "100%" }}
            testID="probe-universal-disabled-btn"
            variant="filled"
          />
          <Row spacing={12} style={{ width: "100%" }}>
            <Button
              label={copy.secondaryAction}
              onPress={() => onLog("universal-button:outlined")}
              style={{ borderRadius: radii.action, height: 48, width: "48%" }}
              testID="probe-universal-outlined-btn"
              variant="outlined"
            />
            <Button
              label={copy.textAction}
              onPress={() => onLog("universal-button:text")}
              style={{ height: 48, width: "48%" }}
              testID="probe-universal-text-btn"
              variant="text"
            />
          </Row>
          <Row
            alignment="center"
            spacing={8}
            style={{
              backgroundColor: colors.canvas,
              borderColor: colors.border,
              borderRadius: radii.action,
              borderWidth: 1,
              height: 48,
              paddingHorizontal: 14,
              width: "100%",
            }}
          >
            <TextInput
              autoCorrect={false}
              cursorColor={colors.highlight}
              onChangeText={(next) => {
                setSearchEcho(next);
                onLog(`universal-input:${next}`);
              }}
              placeholder={copy.searchPlaceholder}
              placeholderTextColor={colors.muted}
              returnKeyType="search"
              style={{ width: "78%" }}
              testID="probe-universal-text-input"
              textStyle={{ color: colors.ink, fontFamily: typography.fontFamily.sans, fontSize: 15 }}
              value={searchState}
            />
            <Button
              label={copy.clearLabel}
              onPress={() => {
                searchState.set("");
                setSearchEcho("");
                onLog("universal-input:clear");
              }}
              testID="probe-universal-text-clear"
              variant="text"
            />
          </Row>
          <Switch
            label={copy.toggleLabel}
            onValueChange={(next) => {
              setToggleOn(next);
              onLog(`universal-switch:${next}`);
            }}
            testID="probe-universal-switch"
            value={toggleOn}
          />
          <Switch disabled label={copy.disabledToggleLabel} onValueChange={() => {}} value={false} />
          <NativeText textStyle={{ color: colors.muted, fontFamily: typography.fontFamily.sans, fontSize: 12, fontWeight: "600" }}>
            {`${copy.snapLabel}: ${copy.snapStops[snapStop]} (${snapStop}/2)`}
          </NativeText>
          <Slider
            max={2}
            min={0}
            onValueChange={(next) => {
              const rounded = Math.max(0, Math.min(2, Math.round(next)));
              setSnapStop(rounded);
              onLog(`universal-slider:${rounded}`);
            }}
            step={1}
            testID="probe-universal-slider"
            value={snapStop}
          />
        </Column>
      </NativeSurfaceHost>
      <ComposeControlComparison copy={copy} onLog={onLog} theme={theme} />
    </View>
  );
}
