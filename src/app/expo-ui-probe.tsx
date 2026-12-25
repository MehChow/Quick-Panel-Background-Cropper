import { ExpoUiProbeScreen } from "@/dev/expo-ui-probe/ExpoUiProbeScreen";
import { Redirect, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

export default function ExpoUiProbeRoute() {
  const router = useRouter();
  const { i18n } = useTranslation();

  if (!__DEV__) {
    return <Redirect href="/" />;
  }

  return (
    <ExpoUiProbeScreen
      deviceLocale={i18n.language}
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
