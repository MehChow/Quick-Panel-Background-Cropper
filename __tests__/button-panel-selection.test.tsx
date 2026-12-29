import { ButtonPanelSelection } from "@/features/quick-panel/calibration/advanced/components/ButtonPanelSelection";
import type {
  ButtonCalibrationItem,
  PanelRect,
  PickedImage,
} from "@/features/quick-panel/model/types";
import { darkTheme, lightTheme, ThemeProvider } from "@/theme";
import { fireEvent, render } from "@testing-library/react-native";
import { useState } from "react";
import { Dimensions, Keyboard, Text, View } from "react-native";
import en from "../i18next/locales/en";
import es from "../i18next/locales/es";
import zh from "../i18next/locales/zh";

let activeLocale: "en" | "zh" | "es" = "en";

const localeMap = {
  en: en.translation,
  zh: zh.translation,
  es: es.translation,
};

function mockTranslateKey(key: string, options?: Record<string, string | number>) {
  const value = key
    .split(".")
    .reduce<unknown>((node, part) => (node as Record<string, unknown>)?.[part], localeMap[activeLocale]);
  if (typeof value !== "string") return key;
  if (!options) return value;
  return Object.entries(options).reduce(
    (result, [token, replacement]) => result.replaceAll(`{{${token}}}`, String(replacement)),
    value,
  );
}

jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string, options?: Record<string, string | number>) => mockTranslateKey(key, options) }),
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
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ bottom: 15, left: 0, right: 0, top: 34 }),
}));

jest.mock("@react-native-vector-icons/lucide", () => ({
  Lucide: ({ name, color }: { name: string; color?: string }) => {
    const { Text: MockText } = jest.requireActual("react-native");
    return <MockText testID={`lucide-${name}`}>{`${name}:${color ?? ""}`}</MockText>;
  },
}));

jest.mock(
  "@/features/quick-panel/calibration/advanced/components/CalibrationAreaPreview",
  () => ({
    CalibrationAreaPreview: ({
      children,
    }: {
      children: (previewTrigger: React.ReactNode) => React.ReactNode;
    }) => {
      const { Text: MockText, View: MockView } = jest.requireActual("react-native");
      return (
        <>{children(<MockView testID="peek-trigger"><MockText>Peek</MockText></MockView>)}</>
      );
    },
  }),
);

const outerRect: PanelRect = {
  x: 10,
  y: 20,
  width: 200,
  height: 360,
  radius: 0,
};

const screenshot: PickedImage = {
  uri: "file:///screenshot.png",
  width: 240,
  height: 500,
};

function StatefulHarness({ initial }: { initial: ButtonCalibrationItem[] }) {
  const [buttons, setButtons] = useState(initial);
  return (
    <ThemeProvider>
      <ButtonPanelSelection
        buttons={buttons}
        onButtonsChange={setButtons}
        outerRect={outerRect}
        screenshot={screenshot}
      />
      <Text testID="selection-order">
        {buttons.map((item) => `${item.id}:${item.label}:${item.customIconId ?? "built-in"}`).join("|")}
      </Text>
    </ThemeProvider>
  );
}

describe("ButtonPanelSelection", () => {
  beforeEach(() => {
    activeLocale = "en";
  });

  it("shows empty guidance and error notice when no Buttons are selected (Q3)", async () => {
    const screen = await render(<StatefulHarness initial={[]} />);

    expect(screen.getByTestId("peek-trigger")).toBeTruthy();
    expect(
      screen.getByText(en.translation.advancedCalibration.noButtonsSelected),
    ).toBeTruthy();
    expect(
      screen.getByText(en.translation.errors.selectAdvancedButton),
    ).toBeTruthy();

    await fireEvent.press(screen.getByRole("checkbox", { name: "Wi-Fi" }));
    expect(screen.queryByTestId("button-empty-hint")).toBeNull();
    expect(screen.queryByTestId("button-empty-error")).toBeNull();
    expect(screen.getByTestId("selection-order")).toHaveTextContent("button-1:Wi-Fi:built-in");
  });

  it("supports the five-chip Shazam/Music example, separate built-in/custom cues and picker cancellation (Q1b, Q2, Q5)", async () => {
    const screen = await render(<StatefulHarness initial={[]} />);

    await fireEvent.press(screen.getByRole("checkbox", { name: "Wi-Fi" }));
    await fireEvent.press(screen.getByRole("checkbox", { name: "Bluetooth" }));

    // Search for Shazam -> single-line Add “Shazam”
    await fireEvent.changeText(screen.getByTestId("button-search-input"), "Shazam");
    expect(screen.getByText("Add “Shazam”")).toBeTruthy();

    // Open Q5 icon picker, select Music, then cancel via scrim -> preserves search & selections
    await fireEvent.press(screen.getByTestId("add-custom-button-row"));
    await fireEvent.press(screen.getByTestId("icon-tab-other"));
    await fireEvent.press(screen.getByLabelText("Music"));
    await fireEvent.press(
      screen.getByTestId("custom-button-icon-sheet-scrim", { includeHiddenElements: true }),
    );
    expect(screen.getByTestId("button-search-input").props.value).toBe("Shazam");
    expect(screen.getByTestId("selection-order")).toHaveTextContent(
      "button-1:Wi-Fi:built-in|button-2:Bluetooth:built-in",
    );

    // Reopen Q5, select Music under Generic and confirm Add “Shazam”
    await fireEvent.press(screen.getByTestId("add-custom-button-row"));
    await fireEvent.press(screen.getByTestId("icon-tab-other"));
    await fireEvent.press(screen.getByLabelText("Music"));
    await fireEvent.press(screen.getByTestId("custom-button-icon-confirm"));

    expect(screen.getByTestId("button-search-input").props.value).toBe("");
    await fireEvent.press(screen.getByRole("checkbox", { name: "Quick Share" }));
    await fireEvent.press(screen.getByRole("checkbox", { name: "Mobile Data" }));

    expect(screen.getByTestId("selection-order")).toHaveTextContent(
      "button-1:Wi-Fi:built-in|button-2:Bluetooth:built-in|button-3:Shazam:music|button-4:Quick Share:built-in|button-5:Mobile Data:built-in",
    );

    // Separate built-in (blue) vs custom (amber) cues and 48dp hit targets
    const builtInChip = screen.getByTestId("selected-button-chip-button-1");
    const customChip = screen.getByTestId("selected-button-chip-button-3");
    expect(builtInChip.props.style).toEqual(expect.objectContaining({ minHeight: 48, minWidth: 48 }));
    expect(customChip.props.style).toEqual(expect.objectContaining({ minHeight: 48, minWidth: 48 }));
    expect(screen.getAllByText(new RegExp(lightTheme.colors.chipBuiltInAccent)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(new RegExp(lightTheme.colors.chipCustomAccent)).length).toBeGreaterThan(0);

    // Removing via chip preserves selection order of remaining Buttons
    await fireEvent.press(screen.getByLabelText("Remove Wi-Fi"));
    expect(screen.getByTestId("selection-order")).toHaveTextContent(
      "button-1:Bluetooth:built-in|button-2:Shazam:music|button-3:Quick Share:built-in|button-4:Mobile Data:built-in",
    );
  });

  it("shows duplicate feedback for canonical, case-insensitive, custom and localized duplicates (Q4)", async () => {
    const initial: ButtonCalibrationItem[] = [
      { id: "button-1", label: "Wi-Fi", customIconId: null, rect: outerRect },
      { id: "button-2", label: "Bluetooth", customIconId: null, rect: outerRect },
      { id: "button-3", label: "Shazam", customIconId: "music", rect: outerRect },
    ];
    const screen = await render(<StatefulHarness initial={initial} />);

    // Case-insensitive built-in duplicate
    await fireEvent.changeText(screen.getByTestId("button-search-input"), "wi-fi");
    expect(screen.getByTestId("button-duplicate-notice")).toHaveTextContent(/Wi-Fi/);
    expect(screen.getByTestId("button-duplicate-hint")).toHaveTextContent(
      en.translation.advancedCalibration.duplicateButtonHint,
    );
    expect(screen.queryByTestId("add-custom-button-row")).toBeNull();
    expect(screen.getByRole("checkbox", { name: "Wi-Fi", checked: true })).toBeTruthy();

    // Custom duplicate
    await fireEvent.changeText(screen.getByTestId("button-search-input"), "shazam");
    expect(screen.getByTestId("button-duplicate-notice")).toHaveTextContent(/Shazam/);
    expect(screen.queryByTestId("add-custom-button-row")).toBeNull();

    // Clear search button clears query
    await fireEvent.press(screen.getByTestId("button-search-input-clear"));
    expect(screen.getByTestId("button-search-input").props.value).toBe("");
    expect(screen.queryByTestId("button-duplicate-notice")).toBeNull();
  });

  it("searches both localized and canonical Button names in zh-TW and es and detects localized duplicates", async () => {
    activeLocale = "zh";
    const initial: ButtonCalibrationItem[] = [
      { id: "button-1", label: "Bluetooth", customIconId: null, rect: outerRect },
    ];
    const zhScreen = await render(<StatefulHarness initial={initial} />);

    // Search localized "流動數據" and select -> stores canonical "Mobile Data"
    await fireEvent.changeText(zhScreen.getByTestId("button-search-input"), "流動數據");
    expect(zhScreen.queryByTestId("add-custom-button-row")).toBeNull();
    await fireEvent.press(zhScreen.getByRole("checkbox", { name: "流動數據" }));
    expect(zhScreen.getByTestId("selection-order")).toHaveTextContent(
      "button-1:Bluetooth:built-in|button-2:Mobile Data:built-in",
    );

    // Search canonical "Flight" in zh-TW -> finds localized "飛行模式"
    await fireEvent.changeText(zhScreen.getByTestId("button-search-input"), "Flight");
    expect(zhScreen.getByRole("checkbox", { name: "飛行模式" })).toBeTruthy();

    // Localized duplicate "藍牙" triggers duplicate feedback
    await fireEvent.changeText(zhScreen.getByTestId("button-search-input"), "藍牙");
    expect(zhScreen.getByTestId("button-duplicate-notice")).toHaveTextContent(/藍牙/);
    expect(zhScreen.queryByTestId("add-custom-button-row")).toBeNull();

    // Spanish search
    activeLocale = "es";
    const esScreen = await render(<StatefulHarness initial={initial} />);
    await fireEvent.changeText(esScreen.getByTestId("button-search-input"), "avión");
    expect(esScreen.getByRole("checkbox", { name: "Modo avión" })).toBeTruthy();
    expect(darkTheme.colors.chipBuiltInAccent).not.toBe(darkTheme.colors.chipCustomAccent);
  });

  it.each([
    ["en", 320, 568],
    ["es", 390, 844],
    ["zh", 430, 932],
    ["es", 884, 844],
  ] as const)(
    "keeps five selected chips and scrollable catalog rows reachable with keyboard open (%s, %ix%i)",
    async (locale, width, height) => {
      activeLocale = locale;
      const originalWindow = Dimensions.get("window");
      Dimensions.set({ window: { ...originalWindow, width, height, fontScale: 1 } });
      const keyboardSpy = jest.spyOn(Keyboard, "isVisible").mockReturnValue(true);

      const fiveButtons: ButtonCalibrationItem[] = [
        { id: "button-1", label: "Wi-Fi", customIconId: null, rect: outerRect },
        { id: "button-2", label: "Bluetooth", customIconId: null, rect: outerRect },
        { id: "button-3", label: "Shazam", customIconId: "music", rect: outerRect },
        { id: "button-4", label: "Quick Share", customIconId: null, rect: outerRect },
        { id: "button-5", label: "Mobile Data", customIconId: null, rect: outerRect },
      ];

      try {
        const screen = await render(<StatefulHarness initial={fiveButtons} />);
        await fireEvent.changeText(screen.getByTestId("button-search-input"), "Wi");

        expect(screen.getByTestId("selected-buttons-wrap")).toBeTruthy();
        expect(screen.getByTestId("selected-button-chip-button-5")).toBeTruthy();
        expect(screen.getByTestId("button-catalog-list")).toBeTruthy();
        expect(screen.getByRole("checkbox", { name: "Wi-Fi", checked: true })).toBeTruthy();
        await screen.unmount();
      } finally {
        keyboardSpy.mockRestore();
        Dimensions.set({ window: originalWindow });
      }
    },
  );
});
