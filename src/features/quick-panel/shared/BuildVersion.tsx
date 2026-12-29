import { AppText } from "@/components/ui";
import * as Application from "expo-application";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

export default function BuildVersion() {
  const { t } = useTranslation();
  const version = Application.nativeApplicationVersion;
  const build = Application.nativeBuildVersion;

  if (!version && !build) {
    return null;
  }

  const label =
    version && build
      ? t("landing.buildLabel", { build, version })
      : `Build: ${version ?? build}`;

  return (
    <View style={{ alignItems: "center", width: "100%" }}>
      <AppText
        align="center"
        style={{ fontWeight: "400" }}
        tabularNums
        testID="landing-build-version"
        tone="muted"
        variant="micro"
      >
        {label}
      </AppText>
    </View>
  );
}
