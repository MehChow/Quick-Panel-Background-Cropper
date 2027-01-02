import { AppGradientBackground } from "@/features/quick-panel/shared/AppGradientBackground";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import ThemeReferenceRoute from "@/app/theme-reference";
import { darkTheme, lightTheme, NativeSurfaceHost, ThemeProvider, useAppTheme } from "@/theme";
import { ThemeReferenceScreen } from "@/dev/theme-reference/ThemeReferenceScreen";
import { act, fireEvent, render } from "@testing-library/react-native";
import { useState } from "react";
import { Appearance, AppState, type AppStateStatus, Platform, Pressable, Text, View } from "react-native";

const mockRouterBack = jest.fn();
const mockRouterReplace = jest.fn();

jest.mock("expo-router", () => {
  const React = jest.requireActual("react");
  const { Text: RNText } = jest.requireActual("react-native");
  return {
    Redirect: ({ href }: { href: string }) =>
      React.createElement(RNText, { testID: "router-redirect" }, href),
    useRouter: () => ({
      back: mockRouterBack,
      canGoBack: () => true,
      replace: mockRouterReplace,
    }),
  };
});

jest.mock("react-i18next", () => ({
  ...jest.requireActual("react-i18next"),
  useTranslation: () => ({ i18n: { language: "en" } }),
}));

const mockSetBackgroundColorAsync = jest.fn(() => Promise.resolve());
const mockNavBarSetStyle = jest.fn();
const mockStatusBarProps: Array<Record<string, unknown>> = [];
const mockNavBarProps: Array<Record<string, unknown>> = [];
const mockHostProps: Array<Record<string, unknown>> = [];
const mockGradientProps: Array<Record<string, unknown>> = [];

jest.mock("expo-system-ui", () => ({
  setBackgroundColorAsync: (...args: unknown[]) =>
    (mockSetBackgroundColorAsync as (...a: unknown[]) => Promise<void>)(...args),
}));

jest.mock("expo-status-bar", () => ({
  StatusBar: (props: Record<string, unknown>) => {
    mockStatusBarProps.push(props);
    return null;
  },
}));

jest.mock("expo-navigation-bar", () => {
  const NavigationBar = (props: Record<string, unknown>) => {
    mockNavBarProps.push(props);
    return null;
  };
  NavigationBar.setStyle = (...args: unknown[]) => mockNavBarSetStyle(...args);
  return { NavigationBar };
});

jest.mock("expo-linear-gradient", () => {
  const React = jest.requireActual("react");
  const { View: RNView } = jest.requireActual("react-native");
  return {
    LinearGradient: (props: Record<string, unknown>) => {
      mockGradientProps.push(props);
      return React.createElement(RNView, { testID: "app-gradient-linear", ...props });
    },
  };
});

jest.mock("@expo/ui", () => {
  const React = jest.requireActual("react");
  const { View: RNView, Text: RNText, Pressable: RNPressable } = jest.requireActual("react-native");
  return {
    Host: ({ children, ...props }: { children?: React.ReactNode } & Record<string, unknown>) => {
      mockHostProps.push(props);
      return React.createElement(RNView, { testID: "expo-ui-host" }, children);
    },
    Column: ({ children }: { children?: React.ReactNode }) =>
      React.createElement(RNView, null, children),
    Text: ({ children }: { children?: string }) =>
      React.createElement(RNText, null, children),
    Switch: ({ label }: { label?: string }) =>
      React.createElement(RNText, null, label ?? "Switch"),
    Button: ({ label, onPress }: { label?: string; onPress?: () => void }) =>
      React.createElement(RNPressable, { onPress }, React.createElement(RNText, null, label)),
  };
});

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 36, bottom: 48, left: 0, right: 0 }),
}));

function DraftHarness() {
  const theme = useAppTheme();
  const [draftValue, setDraftValue] = useState("initial-draft");
  return (
    <View>
      <AppGradientBackground />
      <Text testID="active-scheme">{theme.scheme}</Text>
      <Text testID="draft-state">{draftValue}</Text>
      <Pressable onPress={() => setDraftValue("edited-draft")} testID="edit-draft">
        <Text>Edit</Text>
      </Pressable>
      <NativeSurfaceHost>
        <Text>Native child</Text>
      </NativeSurfaceHost>
    </View>
  );
}

describe("ThemeProvider and app-shell system appearance", () => {
  const originalPlatform = Platform.OS;

  beforeEach(() => {
    jest.clearAllMocks();
    mockStatusBarProps.length = 0;
    mockNavBarProps.length = 0;
    mockHostProps.length = 0;
    mockGradientProps.length = 0;
    Object.defineProperty(Platform, "OS", { configurable: true, value: "android" });
  });

  afterAll(() => {
    Object.defineProperty(Platform, "OS", { configurable: true, value: originalPlatform });
  });

  it("falls back deterministically to light when the OS scheme is unset and never writes MMKV", async () => {
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue(null);
    const mmkvStore = (globalThis as typeof globalThis & {
      __mmkvStore?: Map<string, boolean | string>;
    }).__mmkvStore;

    const screen = await render(
      <ThemeProvider>
        <DraftHarness />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("active-scheme").props.children).toBe("light");
    expect(mockSetBackgroundColorAsync).toHaveBeenCalledWith(lightTheme.colors.canvas);
    expect(mockStatusBarProps.at(-1)?.style).toBe("dark");
    expect(mockNavBarProps.at(-1)?.style).toBe("dark");
    expect(mockNavBarSetStyle).toHaveBeenCalledWith("dark");
    expect(screen.getByTestId("app-gradient-light").props.colors).toEqual(
      lightTheme.gradient.colors,
    );
    expect(screen.getByTestId("app-gradient-dark").props.colors).toEqual(
      darkTheme.gradient.colors,
    );
    expect(screen.getByTestId("app-gradient-dark-layer")).toHaveStyle({
      opacity: 0,
    });
    expect(mockHostProps.at(-1)).toMatchObject({
      colorScheme: "light",
      seedColor: lightTheme.nativeHost.seedColor,
      colorOverrides: lightTheme.nativeHost.materialColorOverrides,
    });
    expect(mmkvStore?.size ?? 0).toBe(0);
  });

  it("updates shell surfaces on runtime scheme change and foreground resume without resetting in-memory drafts", async () => {
    let currentScheme: "light" | "dark" | null = "dark";
    const appearanceListeners: Array<(prefs: { colorScheme: "light" | "dark" | null }) => void> = [];
    const appStateListeners: Array<(state: AppStateStatus) => void> = [];

    jest.spyOn(Appearance, "getColorScheme").mockImplementation(() => currentScheme);
    jest.spyOn(Appearance, "addChangeListener").mockImplementation((listener) => {
      appearanceListeners.push(listener as (prefs: { colorScheme: "light" | "dark" | null }) => void);
      return { remove: jest.fn() };
    });
    jest.spyOn(AppState, "addEventListener").mockImplementation((_event, listener) => {
      appStateListeners.push(listener as (state: AppStateStatus) => void);
      return { remove: jest.fn() };
    });

    const screen = await render(
      <ThemeProvider>
        <DraftHarness />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("active-scheme").props.children).toBe("dark");
    expect(screen.getByTestId("app-gradient-dark-layer")).toHaveStyle({
      opacity: 1,
    });
    expect(mockStatusBarProps.at(-1)?.style).toBe("light");

    await fireEvent.press(screen.getByTestId("edit-draft"));
    expect(screen.getByTestId("draft-state").props.children).toBe("edited-draft");

    // Runtime system appearance toggle to Light (Caramel cream)
    currentScheme = "light";
    await act(async () => {
      for (const listener of appearanceListeners) {
        listener({ colorScheme: "light" });
      }
    });

    expect(screen.getByTestId("active-scheme").props.children).toBe("light");
    expect(screen.getByTestId("draft-state").props.children).toBe("edited-draft");
    expect(screen.getByTestId("app-gradient-dark-layer")).toHaveStyle({
      opacity: 0,
    });
    expect(mockSetBackgroundColorAsync).toHaveBeenLastCalledWith(lightTheme.colors.canvas);
    expect(mockStatusBarProps.at(-1)?.style).toBe("dark");
    expect(mockNavBarSetStyle).toHaveBeenLastCalledWith("dark");
    expect(mockHostProps.at(-1)?.colorScheme).toBe("light");

    // Foreground resume picks up scheme change that happened while backgrounded
    currentScheme = "dark";
    await act(async () => {
      for (const listener of appStateListeners) {
        listener("active");
      }
    });

    expect(screen.getByTestId("active-scheme").props.children).toBe("dark");
    expect(screen.getByTestId("draft-state").props.children).toBe("edited-draft");
    expect(screen.getByTestId("app-gradient-dark-layer")).toHaveStyle({
      opacity: 1,
    });
    expect(mockSetBackgroundColorAsync).toHaveBeenLastCalledWith(darkTheme.colors.canvas);
    expect(mockStatusBarProps.at(-1)?.style).toBe("light");
    expect(mockNavBarSetStyle).toHaveBeenLastCalledWith("light");
    expect(mockHostProps.at(-1)?.colorScheme).toBe("dark");
  });

  it("renders the development foundation reference view with real insets, Inter weights, CJK fallback and Expo UI Host", async () => {
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue("light");
    const onBack = jest.fn();

    const screen = await render(
      <ThemeProvider>
        <ThemeReferenceScreen locale="zh" onBack={onBack} />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("theme-reference-screen")).toBeTruthy();
    expect(screen.getByTestId("theme-reference-scheme-badge").props.children).toBe(
      "LIGHT · CARAMEL CREAM",
    );
    expect(screen.getByTestId("theme-reference-insets").props.children).toContain(
      "Insets T:36 B:48",
    );
    expect(screen.getByTestId("theme-reference-cjk-sample")).toBeTruthy();
    expect(screen.getByTestId("expo-ui-host")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("theme-reference-back"));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("preserves active target, draft, photo transform and identifier settings across live scheme toggles without saving", async () => {
    let appearanceListener: ((prefs: { colorScheme: "light" | "dark" | null }) => void) | null = null;
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue("dark");
    jest.spyOn(Appearance, "addChangeListener").mockImplementation((listener) => {
      appearanceListener = listener as typeof appearanceListener;
      return { remove: jest.fn() };
    });

    const mmkvStore = (globalThis as typeof globalThis & {
      __mmkvStore?: Map<string, boolean | string>;
    }).__mmkvStore;

    const initialTransform = { scale: 1.42, x: -24, y: 18 };
    const initialPhoto = { height: 2048, uri: "file:///cache/working-photo.png", width: 1024 };
    const initialDraftRect = { height: 420, radius: 16, width: 220, x: 18, y: 84 };
    useQuickPanelStore.setState({
      step: "adjustBackground",
      selectedAdvancedTarget: "combined",
      calibrationDraft: {
        target: "combined", screenshot: null, outerRect: initialDraftRect, enabledControls: ["buttonBox"], controlPanels: null, buttons: [],
      },
      image: initialPhoto,
      transform: initialTransform,
    });
    const mmkvKeysBefore = new Set(mmkvStore?.keys() ?? []);

    const screen = await render(
      <ThemeProvider>
        <DraftHarness />
      </ThemeProvider>,
    );

    await act(async () => {
      appearanceListener?.({ colorScheme: "light" });
    });

    expect(screen.getByTestId("active-scheme").props.children).toBe("light");
    const state = useQuickPanelStore.getState();
    expect(state.step).toBe("adjustBackground");
    expect(state.selectedAdvancedTarget).toBe("combined");
    expect(state.calibrationDraft?.outerRect).toEqual(initialDraftRect);
    expect(state.image).toEqual(initialPhoto);
    expect(state.transform).toEqual(initialTransform);
    expect(new Set(mmkvStore?.keys() ?? [])).toEqual(mmkvKeysBefore);
  });

  it("guards the /theme-reference route to development builds only", async () => {
    const devGlobal = globalThis as typeof globalThis & { __DEV__: boolean };
    const prevDev = devGlobal.__DEV__;
    try {
      devGlobal.__DEV__ = true;
      const devScreen = await render(
        <ThemeProvider>
          <ThemeReferenceRoute />
        </ThemeProvider>,
      );
      expect(devScreen.getByTestId("theme-reference-screen")).toBeTruthy();

      devGlobal.__DEV__ = false;
      const prodScreen = await render(
        <ThemeProvider>
          <ThemeReferenceRoute />
        </ThemeProvider>,
      );
      expect(prodScreen.getByTestId("router-redirect").props.children).toBe("/");
    } finally {
      devGlobal.__DEV__ = prevDev;
    }
  });
});
