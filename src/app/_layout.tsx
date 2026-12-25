import { UpdateDialogCoordinator } from "@/features/quick-panel/home/play-update/UpdateDialogCoordinator";
import { AppGradientBackground } from "@/features/quick-panel/shared/AppGradientBackground";
import { StartupResetGate } from "@/features/quick-panel/startup/StartupResetGate";
import { getTheme, ThemeProvider } from "@/theme";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { Appearance, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "../../global.css";
import "../../i18next/i18next";

void SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({
  duration: 500,
  fade: true,
});
void SystemUI.setBackgroundColorAsync(
  getTheme(Appearance.getColorScheme()).colors.canvas,
).catch(() => {});

export default function RootLayout() {
  return (
    <GestureHandlerRootView className="flex-1">
      <SafeAreaProvider>
        <ThemeProvider>
          <BottomSheetModalProvider>
            <StartupResetGate>
              <View style={{ flex: 1 }}>
                <AppGradientBackground />
                <Stack
                  screenOptions={{
                    animation: "slide_from_right",
                    contentStyle: { backgroundColor: "transparent" },
                    headerShown: false,
                  }}
                />
              </View>
              <UpdateDialogCoordinator />
            </StartupResetGate>
          </BottomSheetModalProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
