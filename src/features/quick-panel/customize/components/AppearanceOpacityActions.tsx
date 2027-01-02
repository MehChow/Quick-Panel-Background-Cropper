import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import {
  getVisibleIdentifierParts,
  type ButtonIdentifierAppearance,
} from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";

interface InlineActionProps {
  back?: boolean;
  onPress: () => void;
  testID: string;
}

export function AppearanceInlineAction({ back, onPress, testID }: InlineActionProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        alignItems: "center", flexDirection: "row", gap: 6, minHeight: 48,
        justifyContent: "center", minWidth: 70, opacity: pressed ? 0.65 : 1,
      })}
      testID={testID}
    >
      <Lucide name={back ? "arrow-left" : "undo-2"} size={17} color={colors.highlight} />
      <AppText tone="highlight" variant="bodyStrong">
        {t(back ? "customize.appearanceMatchBack" : "customize.appearanceUndo")}
      </AppText>
    </Pressable>
  );
}

interface MixedOpacityCardProps {
  appearance: ButtonIdentifierAppearance;
  contentMode: ButtonIdentifierContentMode;
  onMatch: () => void;
}

export function MixedOpacityCard({ appearance, contentMode, onMatch }: MixedOpacityCardProps) {
  const { t } = useTranslation();
  const { colors, radii } = useAppTheme();
  const names = {
    circle: t("customize.appearancePartCircle"),
    icon: t("customize.appearancePartIcon"),
    label: t("customize.appearancePartLabel"),
  };
  const parts = getVisibleIdentifierParts(contentMode);
  return (
    <View style={{ minHeight: 80 }} testID="appearance-mixed">
      <View style={{
        alignItems: "center", flexDirection: "row", flexWrap: "wrap",
        justifyContent: "space-between", columnGap: 6,
      }}>
        <AppText variant="bodyStrong">{t("customize.appearanceOpacityByPart")}</AppText>
        <Pressable
          accessibilityRole="button"
          onPress={onMatch}
          style={{ minHeight: 48, justifyContent: "center" }}
          testID="appearance-match"
        >
          {({ pressed }) => (
            <View style={{
              alignItems: "center", flexDirection: "row", gap: 7,
              backgroundColor: pressed ? colors.surfacePressed : colors.surfaceActive,
              borderRadius: radii.full, minHeight: 36, paddingHorizontal: 12,
            }}>
              <Lucide name="link-2" color={colors.highlight} size={18} />
              <AppText variant="bodyStrong" tone="highlight">
                {t("customize.appearanceMatchOpacity")}
              </AppText>
            </View>
          )}
        </Pressable>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "space-between" }}>
        {parts.map(part => (
          <View key={part} style={{ flexDirection: "row", gap: 6 }}>
            <AppText tone="muted">{names[part]}</AppText>
            <AppText tabularNums variant="bodyStrong" style={{ color: colors.appearanceMixedOpacity }}>
              {appearance[part].opacity}%
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}
