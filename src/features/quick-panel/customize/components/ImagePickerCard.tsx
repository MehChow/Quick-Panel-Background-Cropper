import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, View } from "react-native";

interface Props {
  onRecalibrate?: () => void;
  stage?: "preparingPhoto" | "preparingPreview" | "replacingPhoto";
}

export function ImagePickerCard({ stage, onRecalibrate }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  return (
    <View style={{ alignItems: "center", minHeight: 364, paddingTop: 18 }}
      testID={stage === "preparingPreview" ? "preparing-image-preview" : undefined}>
      <View testID="photo-tile" style={{
        width: 180, height: 184, borderRadius: 32, backgroundColor: colors.surfaceElevated,
        justifyContent: "center", alignItems: "center",
      }}>
        <Lucide color={colors.highlight} name="image" size={52} />
      </View>
      {stage ? (
        <View accessibilityLiveRegion="polite" style={{ alignItems: "center", gap: 16, paddingTop: 24 }}>
          <ActivityIndicator color={colors.highlight} size="large" />
          <AppText variant="subhead" align="center">{t(`customize.${stage}`)}</AppText>
          <AppText tone="secondary" align="center">{t(`customize.${stage}Body`)}</AppText>
        </View>
      ) : (
        <View style={{ alignItems: "center", gap: 12, paddingTop: 36, width: "100%" }}>
          <AppText align="center" variant="subhead">{t("customize.pickerTitle")}</AppText>
          <Pressable accessibilityRole="link" accessibilityLabel={t("customize.recalibrate")}
            style={{ minHeight: 48, justifyContent: "center" }} onPress={onRecalibrate}>
            <View style={{
              alignItems: "flex-start",
              columnGap: 4,
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              rowGap: 4,
            }}>
              <AppText align="center" tone="muted">
                {t("customize.advancedCalibrated")}
              </AppText>
              <View
                testID="recalibrate-link-underline"
                style={{
                  borderBottomColor: colors.highlight,
                  borderBottomWidth: 1,
                }}
              >
                <AppText align="center" tone="highlight">
                  {t("customize.recalibrate")}
                </AppText>
              </View>
            </View>
          </Pressable>
        </View>
      )}
    </View>
  );
}
