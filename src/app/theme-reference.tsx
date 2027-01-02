import { ThemeReferenceScreen } from "@/dev/theme-reference/ThemeReferenceScreen";
import { Redirect, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

export default function ThemeReferenceRoute() {
  const router = useRouter();
  const { i18n } = useTranslation();

  if (!__DEV__) {
    return <Redirect href="/" />;
  }

  return (
    <ThemeReferenceScreen
      locale={i18n.language}
      onBack={() => {
        if (router.canGoBack()) {
          router.back();
          return;
        }
        router.replace("/");
      }}
    />
  );
}
