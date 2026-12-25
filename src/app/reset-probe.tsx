import { ResetProbeScreen } from "@/dev/reset-probe/ResetProbeScreen";
import { Redirect, useRouter } from "expo-router";

export default function ResetProbeRoute() {
  const router = useRouter();

  if (!__DEV__) {
    return <Redirect href="/" />;
  }

  return (
    <ResetProbeScreen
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
