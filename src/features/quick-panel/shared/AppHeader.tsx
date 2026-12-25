import { AppText } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

interface AppHeaderProps {
  subtitle?: string;
  title?: string;
}

export function AppHeader({ title, subtitle }: AppHeaderProps) {
  const { t } = useTranslation();

  return (
    <View style={{ alignItems: "center", gap: 10, width: "100%" }}>
      <AppText align="center" testID="landing-headline" tone="ink" variant="hero">
        {title ?? t("home.title")}
      </AppText>
      <AppText align="center" testID="landing-subtitle" tone="secondary" variant="body">
        {subtitle ?? t("home.subtitle")}
      </AppText>
    </View>
  );
}
