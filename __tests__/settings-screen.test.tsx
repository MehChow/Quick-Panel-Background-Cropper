import SettingsRoute from "@/app/settings";
import { AppPreferencesProvider } from "@/features/quick-panel/settings/AppPreferencesProvider";
import { formatAppVersion } from "@/features/quick-panel/settings/app-version";
import { SettingsScreen } from "@/features/quick-panel/settings/SettingsScreen";
import { AppGradientBackground } from "@/features/quick-panel/shared/AppGradientBackground";
import {
  loadLanguagePreference,
  loadLanguagePreferenceIfReady,
  loadThemePreference,
  loadThemePreferenceIfReady,
  saveLanguagePreference,
  saveThemePreference,
} from "@/features/quick-panel/store/preferences-storage";
import {
  inspectAndPrepareStartupStorage,
  resetStorageRuntimeForTests,
} from "@/features/quick-panel/store/startup-storage";
import { THEME_TRANSITION_DURATION_MS, useAppTheme } from "@/theme";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import { Appearance, AppState, type AppStateStatus, Dimensions, Text } from "react-native";
import * as Reanimated from "react-native-reanimated";
import i18n from "../i18next/i18next";
import en from "../i18next/locales/en";
import es from "../i18next/locales/es";
import zh from "../i18next/locales/zh";

const mockRouterBack = jest.fn();
const mockRouterReplace = jest.fn();
let mockCanGoBack = true;
let mockSystemLocaleCode = "en";

jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: mockSystemLocaleCode }],
}));

jest.mock("expo-application", () => ({
  nativeApplicationVersion: "2.0.0",
  nativeBuildVersion: "30000054",
}));

jest.mock("expo-haptics", () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
}));

jest.mock("expo-router", () => ({
  useRouter: () => ({
    back: mockRouterBack,
    canGoBack: () => mockCanGoBack,
    replace: mockRouterReplace,
  }),
}));

jest.mock("expo-system-ui", () => ({
  setBackgroundColorAsync: jest.fn(() => Promise.resolve()),
}));

jest.mock("expo-status-bar", () => ({ StatusBar: () => null }));

jest.mock("expo-navigation-bar", () => {
  const NavigationBar = () => null;
  NavigationBar.setStyle = jest.fn();
  return { NavigationBar };
});

jest.mock("expo-linear-gradient", () => {
  const React = jest.requireActual("react");
  const { View: RNView } = jest.requireActual("react-native");
  return {
    LinearGradient: (props: Record<string, unknown>) =>
      React.createElement(RNView, props),
  };
});

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ bottom: 24, left: 0, right: 0, top: 34 }),
}));

function SchemeProbe() {
  const theme = useAppTheme();
  return <Text testID="probe-scheme">{theme.scheme}</Text>;
}

describe("Settings screen and theme/language preferences", () => {
  const originalWindow = Dimensions.get("window");

  beforeEach(async () => {
    jest.clearAllMocks();
    mockCanGoBack = true;
    mockSystemLocaleCode = "en";
    resetStorageRuntimeForTests();
    Dimensions.set({ window: { ...originalWindow, height: 844, width: 390 } });
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue("dark");
    jest.spyOn(Reanimated, "useReducedMotion").mockReturnValue(false);
    await i18n.changeLanguage("en");
  });

  afterAll(() => {
    Dimensions.set({ window: originalWindow });
  });

  it("defaults to System without creating v2 MMKV before StartupResetGate initializes", () => {
    const mmkvExistingIds = (globalThis as typeof globalThis & {
      __mmkvExistingIds?: Set<string>;
    }).__mmkvExistingIds;

    expect(loadThemePreferenceIfReady()).toBe("system");
    expect(loadLanguagePreferenceIfReady()).toBe("system");
    expect(mmkvExistingIds?.has("quick-panel-v2")).toBe(false);
  });

  it("loads phone settings on first launch, persists theme/language overrides in MMKV, and restores them on relaunch", async () => {
    inspectAndPrepareStartupStorage();
    mockSystemLocaleCode = "zh";
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue("dark");

    const firstRender = await render(
      <AppPreferencesProvider>
        <AppGradientBackground />
        <SchemeProbe />
        <SettingsRoute />
      </AppPreferencesProvider>,
    );

    // First launch follows device settings (Dark + Traditional Chinese)
    expect(screen.getByTestId("probe-scheme")).toHaveTextContent("dark");
    expect(screen.getByTestId("settings-title")).toHaveTextContent(
      zh.translation.settings.title,
    );
    expect(screen.getByTestId("settings-theme-system").props.accessibilityState.selected).toBe(true);
    expect(screen.getByTestId("settings-language-system").props.accessibilityState.selected).toBe(true);
    expect(screen.queryByTestId("settings-theme-system-hint")).toBeNull();
    expect(screen.queryByTestId("settings-language-system-hint")).toBeNull();
    expect(screen.getByTestId("settings-app-version")).toHaveTextContent(
      "2.0.0 (30000054)",
    );

    // Switch Theme -> Light and Language -> Spanish
    await fireEvent.press(screen.getByTestId("settings-theme-light"));
    expect(screen.getByTestId("probe-scheme")).toHaveTextContent("light");
    expect(loadThemePreference()).toBe("light");
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);

    // Tapping already-selected Light is a no-op
    await fireEvent.press(screen.getByTestId("settings-theme-light"));
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByTestId("settings-language-es"));
    expect(loadLanguagePreference()).toBe("es");
    expect(screen.getByTestId("settings-title")).toHaveTextContent(
      es.translation.settings.title,
    );
    // Language names remain in native script
    expect(screen.getByTestId("settings-language-en")).toHaveTextContent("English");
    expect(screen.getByTestId("settings-language-zh")).toHaveTextContent("繁體中文");
    expect(screen.getByTestId("settings-language-es")).toHaveTextContent(/Español/);
    expect(screen.getByTestId("settings-language-es-check")).toBeTruthy();

    await firstRender.unmount();

    // Simulate app relaunch with different OS settings: saved MMKV overrides win
    mockSystemLocaleCode = "en";
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue("dark");
    await i18n.changeLanguage("en");

    await render(
      <AppPreferencesProvider>
        <SchemeProbe />
        <SettingsScreen />
      </AppPreferencesProvider>,
    );

    expect(screen.getByTestId("probe-scheme")).toHaveTextContent("light");
    expect(screen.getByTestId("settings-theme-light").props.accessibilityState.selected).toBe(true);
    expect(screen.getByTestId("settings-language-es").props.accessibilityState.selected).toBe(true);
    expect(screen.getByTestId("settings-title")).toHaveTextContent(
      es.translation.settings.title,
    );
  });

  it("ignores OS changes while overridden and resumes tracking OS theme and language when switched back to System", async () => {
    inspectAndPrepareStartupStorage();
    saveThemePreference("light");
    saveLanguagePreference("en");

    let appearanceListener: ((prefs: { colorScheme: "light" | "dark" | null }) => void) | null =
      null;
    const appStateListeners: Array<(state: AppStateStatus) => void> = [];
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue("dark");
    jest.spyOn(Appearance, "addChangeListener").mockImplementation((listener) => {
      appearanceListener = listener as typeof appearanceListener;
      return { remove: jest.fn() };
    });
    jest.spyOn(AppState, "addEventListener").mockImplementation((_event, listener) => {
      appStateListeners.push(listener as (state: AppStateStatus) => void);
      return { remove: jest.fn() };
    });

    await render(
      <AppPreferencesProvider>
        <SchemeProbe />
        <SettingsScreen />
      </AppPreferencesProvider>,
    );

    expect(screen.getByTestId("probe-scheme")).toHaveTextContent("light");

    // OS changes while overridden do not alter active scheme or language
    mockSystemLocaleCode = "es";
    await act(async () => {
      appearanceListener?.({ colorScheme: "dark" });
      appStateListeners.forEach((listener) => listener("active"));
    });
    expect(screen.getByTestId("probe-scheme")).toHaveTextContent("light");
    expect(screen.getByTestId("settings-title")).toHaveTextContent(
      en.translation.settings.title,
    );

    // Returning to System immediately adopts current device theme & language
    await fireEvent.press(screen.getByTestId("settings-theme-system"));
    expect(screen.getByTestId("probe-scheme")).toHaveTextContent("dark");
    expect(screen.queryByTestId("settings-theme-system-hint")).toBeNull();

    await fireEvent.press(screen.getByTestId("settings-language-system"));
    expect(screen.getByTestId("settings-title")).toHaveTextContent(
      es.translation.settings.title,
    );
    expect(screen.queryByTestId("settings-language-system-hint")).toBeNull();
  });

  it("animates theme transitions with withTiming and snaps immediately when reduced motion is enabled", async () => {
    inspectAndPrepareStartupStorage();
    const withTimingSpy = jest.spyOn(Reanimated, "withTiming");

    const animatedView = await render(
      <AppPreferencesProvider>
        <AppGradientBackground />
        <SettingsScreen />
      </AppPreferencesProvider>,
    );

    withTimingSpy.mockClear();
    await fireEvent.press(screen.getByTestId("settings-theme-light"));

    expect(withTimingSpy).toHaveBeenCalledWith(
      0,
      expect.objectContaining({ duration: THEME_TRANSITION_DURATION_MS }),
    );
    expect(screen.getByTestId("app-gradient-dark-layer")).toHaveStyle({
      opacity: 0,
    });

    await animatedView.unmount();

    // Reduced motion snaps without calling withTiming
    jest.spyOn(Reanimated, "useReducedMotion").mockReturnValue(true);
    withTimingSpy.mockClear();

    await render(
      <AppPreferencesProvider>
        <AppGradientBackground />
        <SettingsScreen />
      </AppPreferencesProvider>,
    );

    await fireEvent.press(screen.getByTestId("settings-theme-dark"));
    expect(withTimingSpy).not.toHaveBeenCalled();
    expect(screen.getByTestId("app-gradient-dark-layer")).toHaveStyle({
      opacity: 1,
    });
  });

  it("handles Back navigation cleanly and formats app version edge cases", async () => {
    inspectAndPrepareStartupStorage();

    await render(
      <AppPreferencesProvider>
        <SettingsScreen />
      </AppPreferencesProvider>,
    );

    await fireEvent.press(screen.getByTestId("settings-toolbar-back"));
    expect(mockRouterBack).toHaveBeenCalledTimes(1);

    mockCanGoBack = false;
    await fireEvent.press(screen.getByTestId("settings-toolbar-back"));
    expect(mockRouterReplace).toHaveBeenCalledWith("/");

    expect(formatAppVersion("2.0.0", "30000054")).toBe("2.0.0 (30000054)");
    expect(formatAppVersion("2.0.0", null)).toBe("2.0.0");
    expect(formatAppVersion(null, "30000054")).toBe("30000054");
    expect(formatAppVersion(null, null)).toBe("—");
  });

  it.each([
    ["en", "dark", 320],
    ["zh", "light", 390],
    ["es", "dark", 600],
  ] as const)(
    "renders Settings across %s, %s at %i dp",
    async (locale, scheme, width) => {
      inspectAndPrepareStartupStorage();
      saveLanguagePreference(locale);
      saveThemePreference(scheme);
      Dimensions.set({ window: { ...originalWindow, width } });

      await render(
        <AppPreferencesProvider>
          <SettingsScreen />
        </AppPreferencesProvider>,
      );

      expect(screen.getByTestId("settings-screen")).toBeTruthy();
      expect(screen.getByTestId("settings-theme-section")).toBeTruthy();
      expect(screen.getByTestId("settings-language-section")).toBeTruthy();
      expect(screen.getByTestId("settings-about-section")).toBeTruthy();
      expect(screen.getByTestId("settings-app-version")).toHaveTextContent(
        "2.0.0 (30000054)",
      );
    },
  );
});
