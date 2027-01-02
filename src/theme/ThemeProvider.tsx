import { NavigationBar } from "expo-navigation-bar";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Appearance, AppState, Platform } from "react-native";
import {
  Easing,
  type SharedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import {
  getTheme,
  resolveAppColorScheme,
  resolveThemeColorScheme,
} from "./tokens";
import type { AppColorScheme, QpbcTheme, ThemePreference } from "./types";
import { useSystemColorScheme } from "./useSystemColorScheme";

export const THEME_TRANSITION_DURATION_MS = 280;

const THEME_TRANSITION_EASING = Easing.bezier(0.23, 1, 0.32, 1);

export interface ThemePreferenceContextValue {
  preference: ThemePreference;
  resolvedScheme: AppColorScheme;
  setPreference: (preference: ThemePreference) => void;
  systemScheme: AppColorScheme;
}

const ThemeContext = createContext<QpbcTheme | null>(null);
const ThemePreferenceContext = createContext<ThemePreferenceContextValue | null>(
  null,
);
const ThemeTransitionProgressContext = createContext<SharedValue<number> | null>(
  null,
);

export interface ThemeProviderProps {
  children: ReactNode;
  onChangePreference?: (preference: ThemePreference) => void;
  preference?: ThemePreference;
}

export function ThemeProvider({
  children,
  onChangePreference,
  preference,
}: ThemeProviderProps) {
  const systemScheme = useSystemColorScheme();
  const [internalPreference, setInternalPreference] =
    useState<ThemePreference>("system");
  const activePreference = preference ?? internalPreference;
  const scheme = resolveThemeColorScheme(activePreference, systemScheme);
  const theme = getTheme(scheme);
  const reducedMotion = useReducedMotion();
  const targetProgress = scheme === "dark" ? 1 : 0;
  const themeProgress = useSharedValue(targetProgress);
  const hasMountedRef = useRef(false);

  const setPreference = (next: ThemePreference) => {
    if (preference === undefined) {
      setInternalPreference(next);
    }
    onChangePreference?.(next);
  };

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      themeProgress.value = targetProgress;
      return;
    }

    if (reducedMotion) {
      themeProgress.value = targetProgress;
      return;
    }

    themeProgress.value = withTiming(targetProgress, {
      duration: THEME_TRANSITION_DURATION_MS,
      easing: THEME_TRANSITION_EASING,
    });
  }, [reducedMotion, targetProgress, themeProgress]);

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
      <ThemePreferenceContext.Provider
        value={{
          preference: activePreference,
          resolvedScheme: scheme,
          setPreference,
          systemScheme,
        }}
      >
        <ThemeTransitionProgressContext.Provider value={themeProgress}>
          <StatusBar style={theme.statusBarStyle} />
          {Platform.OS === "android" ? (
            <NavigationBar style={theme.navigationBarStyle} />
          ) : null}
          {children}
        </ThemeTransitionProgressContext.Provider>
      </ThemePreferenceContext.Provider>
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

export function useThemePreference(): ThemePreferenceContextValue {
  const contextValue = useContext(ThemePreferenceContext);
  if (contextValue) {
    return contextValue;
  }

  const systemScheme = resolveAppColorScheme(Appearance.getColorScheme());
  return {
    preference: "system",
    resolvedScheme: systemScheme,
    setPreference: () => {},
    systemScheme,
  };
}

export function useThemeTransitionProgress(): SharedValue<number> {
  const contextProgress = useContext(ThemeTransitionProgressContext);
  const theme = useAppTheme();
  const fallbackProgress = useSharedValue(theme.isDark ? 1 : 0);

  useEffect(() => {
    if (!contextProgress) {
      fallbackProgress.value = theme.isDark ? 1 : 0;
    }
  }, [contextProgress, fallbackProgress, theme.isDark]);

  return contextProgress ?? fallbackProgress;
}
