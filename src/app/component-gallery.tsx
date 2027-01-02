import { ComponentGalleryScreen } from "@/dev/component-gallery/ComponentGalleryScreen";
import { Redirect, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

export default function ComponentGalleryRoute() {
  const router = useRouter();
  const { i18n } = useTranslation();

  if (!__DEV__) {
    return <Redirect href="/" />;
  }

  return (
    <ComponentGalleryScreen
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
