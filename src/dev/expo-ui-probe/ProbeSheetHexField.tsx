import type { QpbcTheme } from "@/theme";
import { Column, type ObservableState, Text as NativeText, TextInput } from "@expo/ui";
import { normalizeHexInput } from "./probe-catalog-data";
import type { ProbeCopy } from "./probe-copy";

interface ProbeSheetHexFieldProps {
  copy: ProbeCopy;
  hexState: ObservableState<string>;
  hexValid: boolean;
  onChange: (normalized: string) => void;
  onFocus: () => void;
  theme: QpbcTheme;
}

export function ProbeSheetHexField({
  copy,
  hexState,
  hexValid,
  onChange,
  onFocus,
  theme,
}: ProbeSheetHexFieldProps) {
  const { colors, radii, typography } = theme;
  const sans = typography.fontFamily.sans;

  return (
    <Column spacing={6} style={{ width: "100%" }}>
      <NativeText textStyle={{ color: colors.secondary, fontFamily: sans, fontSize: 13, fontWeight: "600" }}>
        {copy.hexLabel}
      </NativeText>
      <TextInput
        autoCapitalize="characters"
        autoCorrect={false}
        cursorColor={colors.highlight}
        maxLength={7}
        onChangeText={(next) => onChange(normalizeHexInput(next))}
        onFocus={onFocus}
        placeholder={copy.hexPlaceholder}
        placeholderTextColor={colors.muted}
        returnKeyType="done"
        style={{
          backgroundColor: colors.surfaceElevated,
          borderColor: hexValid ? colors.focus : colors.error,
          borderRadius: radii.action,
          borderWidth: 2,
          height: 48,
          paddingHorizontal: 14,
          width: "100%",
        }}
        testID="probe-sheet-hex-input"
        textStyle={{ color: colors.ink, fontFamily: sans, fontSize: 15, fontWeight: "600" }}
        value={hexState}
      />
      <NativeText textStyle={{ color: hexValid ? colors.success : colors.error, fontFamily: sans, fontSize: 12 }}>
        {hexValid ? copy.hexValid : copy.hexInvalid}
      </NativeText>
    </Column>
  );
}
