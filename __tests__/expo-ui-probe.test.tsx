import ExpoUiProbeRoute from "@/app/expo-ui-probe";
import { ExpoUiProbeScreen } from "@/dev/expo-ui-probe/ExpoUiProbeScreen";
import { isValidHexColor, normalizeHexInput } from "@/dev/expo-ui-probe/probe-catalog-data";
import { getProbeCopy, resolveProbeLocale } from "@/dev/expo-ui-probe/probe-copy";
import { ThemeProvider } from "@/theme";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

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

jest.mock("expo-system-ui", () => ({
  setBackgroundColorAsync: () => Promise.resolve(),
}));

jest.mock("expo-status-bar", () => ({ StatusBar: () => null }));

jest.mock("expo-navigation-bar", () => {
  const NavigationBar = () => null;
  NavigationBar.setStyle = jest.fn();
  return { NavigationBar };
});

jest.mock("expo-image", () => {
  const React = jest.requireActual("react");
  const { View: RNView } = jest.requireActual("react-native");
  return {
    Image: (props: Record<string, unknown>) => React.createElement(RNView, props),
  };
});

jest.mock("react-native-view-shot", () => ({
  captureRef: jest.fn(() => Promise.resolve("file:///cache/probe-1024.png")),
}));

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ bottom: 15, left: 0, right: 0, top: 34 }),
}));

jest.mock("@expo/ui", () => {
  const React = jest.requireActual("react");
  const { View: RNView, Text: RNText, Pressable: RNPressable, TextInput: RNTextInput } =
    jest.requireActual("react-native");
  const ListComponent = ({ children, testID }: { children?: React.ReactNode; testID?: string }) =>
    React.createElement(RNView, { testID }, children);
  ListComponent.ForEach = <T,>({
    data,
    keyExtractor,
    children,
  }: {
    data: readonly T[];
    keyExtractor: (item: T, index: number) => string;
    children: (info: { item: T; index: number }) => React.ReactNode;
  }) =>
    React.createElement(
      React.Fragment,
      null,
      data.map((item, index) =>
        React.createElement(React.Fragment, { key: keyExtractor(item, index) }, children({ item, index })),
      ),
    );
  return {
    BottomSheet: ({ children, isPresented, testID }: { children?: React.ReactNode; isPresented?: boolean; testID?: string }) =>
      isPresented ? React.createElement(RNView, { testID }, children) : null,
    Button: ({ disabled, label, onPress, testID }: { disabled?: boolean; label?: string; onPress?: () => void; testID?: string }) =>
      React.createElement(RNPressable, { disabled, onPress: disabled ? undefined : onPress, testID }, React.createElement(RNText, null, label)),
    Column: ({ children }: { children?: React.ReactNode }) => React.createElement(RNView, null, children),
    Host: ({ children }: { children?: React.ReactNode }) => React.createElement(RNView, { testID: "expo-ui-host" }, children),
    List: ListComponent,
    ListItem: ({ children, onPress, testID, trailing }: { children?: React.ReactNode; onPress?: () => void; testID?: string; trailing?: React.ReactNode }) =>
      React.createElement(RNPressable, { onPress, testID }, children, trailing ? React.createElement(RNText, null, String(trailing)) : null),
    RNHostView: ({ children }: { children?: React.ReactNode }) => React.createElement(RNView, null, children),
    Row: ({ children }: { children?: React.ReactNode }) => React.createElement(RNView, null, children),
    ScrollView: ({ children }: { children?: React.ReactNode }) => React.createElement(RNView, null, children),
    Slider: ({ testID }: { testID?: string }) => React.createElement(RNView, { testID }),
    Switch: ({ disabled, label, onValueChange, testID, value }: { disabled?: boolean; label?: string; onValueChange?: (v: boolean) => void; testID?: string; value?: boolean }) =>
      React.createElement(RNPressable, { disabled, onPress: () => !disabled && onValueChange?.(!value), testID }, React.createElement(RNText, null, label)),
    Text: ({ children }: { children?: string }) => React.createElement(RNText, null, children),
    TextInput: ({ onChangeText, placeholder, testID }: { onChangeText?: (t: string) => void; placeholder?: string; testID?: string }) =>
      React.createElement(RNTextInput, { onChangeText, placeholder, testID }),
    useNativeState: (initial: string) => {
      let current = initial;
      return {
        get: () => current,
        set: (next: string) => {
          current = next;
        },
        get value() {
          return current;
        },
        set value(next: string) {
          current = next;
        },
      };
    },
  };
});

describe("Expo UI Android probe fixture", () => {
  it("resolves all three locales and validates/normalizes HEX values", () => {
    expect(resolveProbeLocale("en-US")).toBe("en");
    expect(resolveProbeLocale("zh-Hant-TW")).toBe("zh-TW");
    expect(resolveProbeLocale("es-ES")).toBe("es");
    expect(resolveProbeLocale("fr-FR")).toBe("en");

    expect(getProbeCopy("en").gotIt).toBe("Got it");
    expect(getProbeCopy("zh-TW").gotIt).toBe("我知道了");
    expect(getProbeCopy("es").gotIt).toBe("Entendido");

    expect(isValidHexColor("#7E5BA8")).toBe(true);
    expect(isValidHexColor("#7E5")).toBe(false);
    expect(normalizeHexInput("7e5ba8ff")).toBe("#7E5BA8");
    expect(normalizeHexInput("zzz")).toBe("#");
  });

  it("redirects away from /expo-ui-probe when __DEV__ is false", async () => {
    const devGlobal = globalThis as unknown as { __DEV__: boolean };
    const originalDev = devGlobal.__DEV__;
    devGlobal.__DEV__ = false;
    try {
      await render(
        <GestureHandlerRootView>
          <ThemeProvider>
            <ExpoUiProbeRoute />
          </ThemeProvider>
        </GestureHandlerRootView>,
      );
      expect(screen.getByTestId("router-redirect").props.children).toBe("/");
    } finally {
      devGlobal.__DEV__ = originalDev;
    }
  });

  it("opens Help sheet, interactive sheet, and non-dismissible download dialog", async () => {
    await render(
      <GestureHandlerRootView>
        <ThemeProvider>
          <ExpoUiProbeScreen deviceLocale="en" onBack={jest.fn()} />
        </ThemeProvider>
      </GestureHandlerRootView>,
    );

    expect(screen.getByTestId("expo-ui-probe-screen")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("probe-open-help-sheet"));
    expect(screen.getByTestId("probe-help-sheet")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("probe-help-sheet-got-it"));
    expect(screen.queryByTestId("probe-help-sheet")).toBeNull();

    await fireEvent.press(screen.getByTestId("probe-open-interactive-sheet"));
    expect(screen.getByTestId("probe-interactive-sheet")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("probe-sheet-cancel"));
    expect(screen.queryByTestId("probe-interactive-sheet")).toBeNull();

    await fireEvent.press(screen.getByTestId("probe-open-download-dialog"));
    expect(screen.getByTestId("probe-download-dialog")).toBeTruthy();
  });
});
