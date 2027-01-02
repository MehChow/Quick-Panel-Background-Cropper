import {
  loadLanguagePreferenceIfReady,
  loadThemePreferenceIfReady,
  saveLanguagePreference,
  saveThemePreference,
} from "@/features/quick-panel/store/preferences-storage";
import {
  ThemeProvider,
  type AppColorScheme,
  type ThemePreference,
  useThemePreference,
} from "@/theme";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { AppState, type AppStateStatus } from "react-native";
import i18n, {
  getSystemLanguage,
  resolveLanguage,
  resolvePreferredLanguage,
} from "../../../../i18next/i18next";
import {
  type LanguagePreference,
  type SupportedLanguage,
} from "../../../../i18next/languages";

export interface AppPreferencesContextValue {
  languagePreference: LanguagePreference;
  resolvedLanguage: SupportedLanguage;
  resolvedScheme: AppColorScheme;
  setLanguagePreference: (preference: LanguagePreference) => void;
  setThemePreference: (preference: ThemePreference) => void;
  systemLanguage: SupportedLanguage;
  systemScheme: AppColorScheme;
  themePreference: ThemePreference;
}

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(
  null,
);

interface AppPreferencesInnerProps {
  children: ReactNode;
  languagePreference: LanguagePreference;
  resolvedLanguage: SupportedLanguage;
  setLanguagePreference: (preference: LanguagePreference) => void;
  setThemePreference: (preference: ThemePreference) => void;
  systemLanguage: SupportedLanguage;
  themePreference: ThemePreference;
}

function AppPreferencesInner({
  children,
  languagePreference,
  resolvedLanguage,
  setLanguagePreference,
  setThemePreference,
  systemLanguage,
  themePreference,
}: AppPreferencesInnerProps) {
  const { resolvedScheme, systemScheme } = useThemePreference();

  return (
    <AppPreferencesContext.Provider
      value={{
        languagePreference,
        resolvedLanguage,
        resolvedScheme,
        setLanguagePreference,
        setThemePreference,
        systemLanguage,
        systemScheme,
        themePreference,
      }}
    >
      {children}
    </AppPreferencesContext.Provider>
  );
}

export interface AppPreferencesProviderProps {
  children: ReactNode;
}

export function AppPreferencesProvider({
  children,
}: AppPreferencesProviderProps) {
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>(
    () => loadThemePreferenceIfReady(),
  );
  const [systemLanguage, setSystemLanguage] = useState<SupportedLanguage>(() =>
    getSystemLanguage(),
  );
  const [languagePreference, setLanguagePreferenceState] =
    useState<LanguagePreference>(() => {
      const saved = loadLanguagePreferenceIfReady();
      const initialResolved = resolvePreferredLanguage(saved, systemLanguage);
      if (i18n.language !== initialResolved) {
        void i18n.changeLanguage(initialResolved);
      }
      return saved;
    });

  const resolvedLanguage = resolvePreferredLanguage(
    languagePreference,
    systemLanguage,
  );

  useEffect(() => {
    if (i18n.language !== resolvedLanguage) {
      void i18n.changeLanguage(resolvedLanguage);
    }
  }, [resolvedLanguage]);

  useEffect(() => {
    const appStateSub = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        if (nextState === "active") {
          const nextSystemLanguage = getSystemLanguage();
          setSystemLanguage((prev) =>
            prev === nextSystemLanguage ? prev : nextSystemLanguage,
          );
        }
      },
    );

    return () => {
      appStateSub.remove();
    };
  }, []);

  const setThemePreference = (next: ThemePreference) => {
    saveThemePreference(next);
    setThemePreferenceState(next);
  };

  const setLanguagePreference = (next: LanguagePreference) => {
    saveLanguagePreference(next);
    setLanguagePreferenceState(next);
    const nextResolved = resolvePreferredLanguage(next, systemLanguage);
    if (i18n.language !== nextResolved) {
      void i18n.changeLanguage(nextResolved);
    }
  };

  return (
    <ThemeProvider
      onChangePreference={setThemePreference}
      preference={themePreference}
    >
      <AppPreferencesInner
        languagePreference={languagePreference}
        resolvedLanguage={resolvedLanguage}
        setLanguagePreference={setLanguagePreference}
        setThemePreference={setThemePreference}
        systemLanguage={systemLanguage}
        themePreference={themePreference}
      >
        {children}
      </AppPreferencesInner>
    </ThemeProvider>
  );
}

export function useAppPreferences(): AppPreferencesContextValue {
  const contextValue = useContext(AppPreferencesContext);
  const fallbackTheme = useThemePreference();

  if (contextValue) {
    return contextValue;
  }

  const systemLanguage = getSystemLanguage();
  const resolvedLanguage = resolveLanguage(i18n.language);

  return {
    languagePreference: "system",
    resolvedLanguage,
    resolvedScheme: fallbackTheme.resolvedScheme,
    setLanguagePreference: (next) => {
      saveLanguagePreference(next);
      void i18n.changeLanguage(resolvePreferredLanguage(next, systemLanguage));
    },
    setThemePreference: (next) => {
      saveThemePreference(next);
      fallbackTheme.setPreference(next);
    },
    systemLanguage,
    systemScheme: fallbackTheme.systemScheme,
    themePreference: fallbackTheme.preference,
  };
}
