import { NavigationBar } from "expo-navigation-bar";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
} from "react";
import { Appearance, AppState, Platform } from "react-native";
import { getTheme } from "./tokens";
import type { AppColorScheme, QpbcTheme } from "./types";
import { useSystemColorScheme } from "./useSystemColorScheme";

const ThemeContext = createContext<QpbcTheme | null>(null);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const scheme = useSystemColorScheme();
  const theme = getTheme(scheme);

  useEffect(() => {
    const syncSystemShell = () => {
      void SystemUI.setBackgroundColorAsync(theme.colors.canvas).catch(
        () => {},
      );
      if (Platform.OS === "android") {
        NavigationBar.setStyle(theme.navigationBarStyle);
      }
    };

    syncSystemShell();

    const appStateSub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        syncSystemShell();
      }
    });

    return () => {
      appStateSub.remove();
    };
  }, [theme.colors.canvas, theme.navigationBarStyle]);

  return (
    <ThemeContext.Provider value={theme}>
      <StatusBar style={theme.statusBarStyle} />
      {Platform.OS === "android" ? (
        <NavigationBar style={theme.navigationBarStyle} />
      ) : null}
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme(): QpbcTheme {
  const contextTheme = useContext(ThemeContext);
  if (contextTheme) {
    return contextTheme;
  }

  return getTheme(Appearance.getColorScheme());
}

export function useAppColorScheme(): AppColorScheme {
  return useAppTheme().scheme;
}
