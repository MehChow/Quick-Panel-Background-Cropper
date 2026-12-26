import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { Stack, usePathname } from "expo-router";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppGradientBackground } from "@/features/quick-panel/shared/AppGradientBackground";
import { ThemeProvider } from "@/theme";
import { PlayUpdateDialog } from "@/features/quick-panel/home/play-update/PlayUpdateDialog";
import { PlayUpdateSuccessDialog } from "@/features/quick-panel/home/play-update/PlayUpdateSuccessDialog";
import { ReleaseAnnouncementDialog } from "@/features/quick-panel/release/ReleaseAnnouncementDialog";
import { activeReleaseAnnouncement } from "@/features/quick-panel/release/ReleaseAnnouncementContent";
import { StartupResetDialog } from "@/features/quick-panel/startup/StartupResetDialog";
import { request } from "./setup";
import { useReport } from "./useReport";

const ignore = () => {};
function Overlay() {
  const {overlay} = request().scene;
  if (!overlay) return null;
  if (overlay === "announcement") return <ReleaseAnnouncementDialog descriptor={activeReleaseAnnouncement} open onDismiss={ignore}/>;
  if (overlay === "resetWarning") return <StartupResetDialog mode="legacy-consent-required" onContinue={ignore} onExit={ignore} onRetry={ignore} visible/>;
  if (overlay === "success") return <PlayUpdateSuccessDialog open onAcknowledge={ignore}/>;
  return <PlayUpdateDialog open onPostpone={ignore} onUpdate={ignore}
    actionsDisabled={overlay === "disabled"}
    progress={overlay === "progress" ? 50 : null}
    state={overlay === "progress" ? "updating" : overlay === "disabled" ? "offer" : overlay}/>;
}

// Read the same live theme and safe-area context as the captured screen.
function RenderReporter() {
  useReport(usePathname());
  return null;
}

export default function Layout() {
  return <GestureHandlerRootView style={{flex:1}}>
    <SafeAreaProvider>
      <ThemeProvider>
        <RenderReporter />
        <BottomSheetModalProvider>
          <View style={{flex:1}} testID={"scene-" + request().scene.id}>
            <AppGradientBackground/>
            <Stack screenOptions={{animation:"none", contentStyle:{backgroundColor:"transparent"},headerShown:false}}/>
          </View>
          <Overlay/>
        </BottomSheetModalProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  </GestureHandlerRootView>;
}
