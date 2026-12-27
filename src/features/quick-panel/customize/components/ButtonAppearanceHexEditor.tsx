import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useTranslation } from "react-i18next";
import { Keyboard, Pressable, TextInput, View } from "react-native";
import { ButtonAppearanceSwatch } from "./ButtonAppearanceSwatch";

interface ButtonAppearanceHexEditorProps {
  activeColor: string;
  colorLabel: string;
  error: string | null;
  hexText: string;
  onChangeText: (text: string) => void;
  onDone: () => void;
}

export function ButtonAppearanceHexEditor({
  activeColor,
  colorLabel,
  error,
  hexText,
  onChangeText,
  onDone,
}: ButtonAppearanceHexEditorProps) {
  const { t } = useTranslation();
  const { colors, radii, typography } = useAppTheme();
  const invalid = error !== null;

  const handleSubmit = () => {
    if (!invalid) {
      Keyboard.dismiss();
      onDone();
    }
  };

  return (
    <View style={{ gap: 10, width: "100%" }} testID="appearance-hex-editor">
      <AppText tone="ink" variant="bodyStrong">
        {colorLabel}
      </AppText>
      <View
        style={{
          alignItems: "center",
          backgroundColor: colors.surfaceElevated,
          borderColor: invalid ? colors.error : colors.highlight,
          borderRadius: radii.action,
          borderWidth: 1.5,
          flexDirection: "row",
          gap: 10,
          minHeight: 56,
          paddingLeft: 14,
          paddingRight: 6,
          width: "100%",
        }}
      >
        <ButtonAppearanceSwatch color={activeColor} size={24} />
        <AppText tone="muted" variant="caption" style={{ fontWeight: "600" }}>
          HEX
        </AppText>
        <TextInput
          accessibilityLabel={t("customize.buttonIdentifierHex")}
          autoCapitalize="characters"
          autoCorrect={false}
          autoFocus
          onChangeText={onChangeText}
          onSubmitEditing={handleSubmit}
          placeholder="#RRGGBB"
          placeholderTextColor={colors.muted}
          returnKeyType="done"
          selectionColor={colors.highlight}
          style={{
            color: colors.ink,
            flex: 1,
            fontFamily: typography.bodyStrong.fontFamily,
            fontSize: 18,
            fontVariant: ["tabular-nums"],
            fontWeight: "600",
            minHeight: 48,
            paddingVertical: 0,
          }}
          testID="button-identifier-hex-input"
          value={hexText}
        />
        {invalid ? (
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{
              alignItems: "center",
              height: 48,
              justifyContent: "center",
              width: 48,
            }}
            testID="appearance-hex-error-icon"
          >
            <Lucide color={colors.error} name="circle-alert" size={20} />
          </View>
        ) : (
          <Pressable
            accessibilityLabel={t("customize.appearanceHexDone")}
            accessibilityRole="button"
            onPress={handleSubmit}
            style={({ pressed }) => ({
              alignItems: "center",
              height: 48,
              justifyContent: "center",
              opacity: pressed ? 0.65 : 1,
              width: 48,
            })}
            testID="appearance-hex-done"
          >
            <Lucide color={colors.highlight} name="circle-check" size={20} />
          </Pressable>
        )}
      </View>
      <AppText
        accessibilityRole={invalid ? "alert" : undefined}
        testID={invalid ? "appearance-hex-error" : "appearance-hex-helper"}
        tone={invalid ? "error" : "secondary"}
        variant="caption"
      >
        {invalid ? error : t("customize.appearanceHexHelper")}
      </AppText>
    </View>
  );
}
