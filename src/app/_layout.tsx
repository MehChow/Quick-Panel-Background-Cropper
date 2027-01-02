import { UpdateDialogCoordinator } from "@/features/quick-panel/home/play-update/UpdateDialogCoordinator";
import { AppPreferencesProvider } from "@/features/quick-panel/settings/AppPreferencesProvider";
import { AppGradientBackground } from "@/features/quick-panel/shared/AppGradientBackground";
import { StartupResetGate } from "@/features/quick-panel/startup/StartupResetGate";
import { loadThemePreferenceIfReady } from "@/features/quick-panel/store/preferences-storage";
import { getTheme, resolveThemeColorScheme } from "@/theme";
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
  getTheme(
    resolveThemeColorScheme(
      loadThemePreferenceIfReady(),
      Appearance.getColorScheme(),
    ),
  ).colors.canvas,
).catch(() => {});

export default function RootLayout() {
  return (
    <GestureHandlerRootView className="flex-1">
      <SafeAreaProvider>
        <AppPreferencesProvider>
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
        </AppPreferencesProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
