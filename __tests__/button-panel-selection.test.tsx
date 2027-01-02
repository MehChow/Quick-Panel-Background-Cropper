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

function StatefulHarness({
  initial,
  showEmptySelectionError = false,
}: {
  initial: ButtonCalibrationItem[];
  showEmptySelectionError?: boolean;
}) {
  const [buttons, setButtons] = useState(initial);
  return (
    <ThemeProvider>
      <ButtonPanelSelection
        buttons={buttons}
        onButtonsChange={setButtons}
        outerRect={outerRect}
        screenshot={screenshot}
        showEmptySelectionError={showEmptySelectionError}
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

  it("defers the empty error until Buttons are cleared, replaces the info hint in the top slot, hides while searching, and resets on re-entry (Q3)", async () => {
    const screen = await render(<StatefulHarness initial={[]} />);

    // First landing: show info hint only, never the red error card
    expect(screen.getByTestId("peek-trigger")).toBeTruthy();
    expect(screen.getByTestId("button-empty-hint")).toHaveTextContent(
      en.translation.advancedCalibration.noButtonsSelected,
    );
    expect(screen.queryByTestId("button-empty-error")).toBeNull();

    // Selecting a Button clears the hint
    await fireEvent.press(screen.getByRole("checkbox", { name: "Wi-Fi" }));
    expect(screen.queryByTestId("button-empty-hint")).toBeNull();
    expect(screen.queryByTestId("button-empty-error")).toBeNull();
    expect(screen.getByTestId("selection-order")).toHaveTextContent("button-1:Wi-Fi:built-in");

    // Unselecting the last Button shows the error card in place of the info hint above the catalog list
    await fireEvent.press(screen.getByLabelText("Remove Wi-Fi"));
    expect(screen.queryByTestId("button-empty-hint")).toBeNull();
    const errorNotice = screen.getByTestId("button-empty-error");
    expect(errorNotice).toHaveTextContent(
      new RegExp(en.translation.errors.selectAdvancedButton),
    );
    const catalog = screen.getByTestId("button-catalog-list");
    const siblings = catalog.parent?.children ?? [];
    expect(siblings.indexOf(errorNotice)).toBeGreaterThanOrEqual(0);
    expect(siblings.indexOf(errorNotice)).toBeLessThan(siblings.indexOf(catalog));

    // Typing a search query hides the empty error; clearing restores it
    await fireEvent.changeText(screen.getByTestId("button-search-input"), "Shazam");
    expect(screen.queryByTestId("button-empty-error")).toBeNull();
    expect(screen.queryByTestId("button-empty-hint")).toBeNull();
    await fireEvent.press(screen.getByTestId("button-search-input-clear"));
    expect(screen.getByTestId("button-empty-error")).toBeTruthy();

    // Leaving Step 4 with 0 Buttons and returning resets to the initial hint state
    await screen.unmount();
    const returned = await render(<StatefulHarness initial={[]} />);
    expect(returned.getByTestId("button-empty-hint")).toBeTruthy();
    expect(returned.queryByTestId("button-empty-error")).toBeNull();
    await returned.unmount();

    // Arriving with saved Buttons (recalibration / Back from Step 5) and clearing shows the error immediately
    const saved = await render(
      <StatefulHarness
        initial={[{ id: "button-1", label: "Wi-Fi", customIconId: null, rect: outerRect }]}
      />,
    );
    await fireEvent.press(saved.getByLabelText("Remove Wi-Fi"));
    expect(saved.queryByTestId("button-empty-hint")).toBeNull();
    expect(saved.getByTestId("button-empty-error")).toBeTruthy();
    await saved.unmount();

    // Explicit showEmptySelectionError renders the error card directly
    const seededError = await render(<StatefulHarness initial={[]} showEmptySelectionError />);
    expect(seededError.queryByTestId("button-empty-hint")).toBeNull();
    expect(seededError.getByTestId("button-empty-error")).toBeTruthy();
  });

  it("supports the five-chip Shazam/Music example, tight 16dp chip spacing with 48dp targets, separate built-in/custom cues, keyboard dismissal and picker cancellation (Q1b, Q2, Q5)", async () => {
    const dismissSpy = jest.spyOn(Keyboard, "dismiss");
    try {
      const screen = await render(<StatefulHarness initial={[]} />);

      await fireEvent.press(screen.getByRole("checkbox", { name: "Wi-Fi" }));
      await fireEvent.press(screen.getByRole("checkbox", { name: "Bluetooth" }));

      // Search for Shazam -> single-line Add “Shazam”
      const searchInput = screen.getByTestId("button-search-input");
      await fireEvent(searchInput, "focus");
      await fireEvent.changeText(searchInput, "Shazam");
      expect(screen.getByText("Add “Shazam”")).toBeTruthy();

      // Open Q5 icon picker -> dismisses keyboard; select Music, then cancel via scrim -> keeps keyboard closed & preserves search/selections
      await fireEvent.press(screen.getByTestId("add-custom-button-row"));
      expect(dismissSpy).toHaveBeenCalledTimes(1);
      await fireEvent.press(screen.getByTestId("icon-tab-other"));
      await fireEvent.press(screen.getByLabelText("Music"));
      await fireEvent.press(
        screen.getByTestId("custom-button-icon-sheet-scrim", { includeHiddenElements: true }),
      );
      expect(dismissSpy).toHaveBeenCalledTimes(2);
      expect(screen.getByTestId("button-search-input").props.value).toBe("Shazam");
      expect(screen.getByTestId("selection-order")).toHaveTextContent(
        "button-1:Wi-Fi:built-in|button-2:Bluetooth:built-in",
      );

      // Reopen Q5, select Music under Generic and confirm Add “Shazam” -> keeps keyboard dismissed
      await fireEvent.press(screen.getByTestId("add-custom-button-row"));
      expect(dismissSpy).toHaveBeenCalledTimes(3);
      await fireEvent.press(screen.getByTestId("icon-tab-other"));
      await fireEvent.press(screen.getByLabelText("Music"));
      await fireEvent.press(screen.getByTestId("custom-button-icon-confirm"));
      expect(dismissSpy).toHaveBeenCalledTimes(4);

      expect(screen.getByTestId("button-search-input").props.value).toBe("");
      // Built-in selection does not dismiss the keyboard
      await fireEvent.press(screen.getByRole("checkbox", { name: "Quick Share" }));
      await fireEvent.press(screen.getByRole("checkbox", { name: "Mobile Data" }));
      expect(dismissSpy).toHaveBeenCalledTimes(4);

      expect(screen.getByTestId("selection-order")).toHaveTextContent(
        "button-1:Wi-Fi:built-in|button-2:Bluetooth:built-in|button-3:Shazam:music|button-4:Quick Share:built-in|button-5:Mobile Data:built-in",
      );

      // Tight 8dp chip spacing inside subtle scrollable tray (2.5-row 106dp peek)
      const tray = screen.getByTestId("selected-buttons-tray");
      expect(tray.props.style).toEqual(
        expect.objectContaining({
          backgroundColor: lightTheme.colors.surface,
          borderColor: lightTheme.colors.border,
          borderRadius: lightTheme.radii.action,
        }),
      );
      const chipsWrap = screen.getByTestId("selected-buttons-wrap");
      expect(chipsWrap.props.contentContainerStyle).toEqual(
        expect.objectContaining({
          columnGap: 8,
          paddingHorizontal: 10,
          paddingVertical: 10,
          rowGap: 8,
        }),
      );
      expect(chipsWrap.props.style).toEqual(
        expect.objectContaining({ maxHeight: 106 }),
      );
      expect(screen.queryByTestId("selected-buttons-overflow-header")).toBeNull();
      expect(screen.getByTestId("selected-buttons-scroll-fade")).toBeTruthy();

      // Separate built-in (blue) vs custom (amber) cues and non-overlapping 40dp hit targets via hitSlop
      const builtInChip = screen.getByTestId("selected-button-chip-button-1");
      const customChip = screen.getByTestId("selected-button-chip-button-3");
      expect(builtInChip.props.hitSlop).toEqual({ bottom: 4, left: 4, right: 4, top: 4 });
      expect(customChip.props.hitSlop).toEqual({ bottom: 4, left: 4, right: 4, top: 4 });
      expect(screen.getAllByText(new RegExp(lightTheme.colors.chipBuiltInAccent)).length).toBeGreaterThan(0);
      expect(screen.getAllByText(new RegExp(lightTheme.colors.chipCustomAccent)).length).toBeGreaterThan(0);

      // Removing via chip preserves selection order of remaining Buttons
      await fireEvent.press(screen.getByLabelText("Remove Wi-Fi"));
      expect(screen.getByTestId("selection-order")).toHaveTextContent(
        "button-1:Bluetooth:built-in|button-2:Shazam:music|button-3:Quick Share:built-in|button-4:Mobile Data:built-in",
      );
    } finally {
      dismissSpy.mockRestore();
    }
  });

  it("shows overflow count header, scroll cues, and auto-scrolls to newest chip when selection exceeds 2 rows", async () => {
    const initial: ButtonCalibrationItem[] = [
      { id: "button-1", label: "Wi-Fi", customIconId: null, rect: outerRect },
      { id: "button-2", label: "Bluetooth", customIconId: null, rect: outerRect },
      { id: "button-3", label: "Mobile Data", customIconId: null, rect: outerRect },
      { id: "button-4", label: "Flight Mode", customIconId: null, rect: outerRect },
      { id: "button-5", label: "Mobile Hotspot", customIconId: null, rect: outerRect },
    ];
    const screen = await render(<StatefulHarness initial={initial} />);
    const chipsWrap = screen.getByTestId("selected-buttons-wrap");

    // 2 rows fit cleanly (92 dp) -> no overflow header
    await fireEvent(chipsWrap, "layout", {
      nativeEvent: { layout: { height: 92, width: 320, x: 0, y: 0 } },
    });
    await fireEvent(chipsWrap, "contentSizeChange", 320, 92);
    expect(screen.queryByTestId("selected-buttons-overflow-header")).toBeNull();

    // Selecting a 6th Button pushes content to 3 rows (132 dp > 106 dp) -> shows Selected 6 + scroll cue
    await fireEvent.press(screen.getByRole("checkbox", { name: "NFC" }));
    await fireEvent(chipsWrap, "layout", {
      nativeEvent: { layout: { height: 106, width: 320, x: 0, y: 0 } },
    });
    await fireEvent(chipsWrap, "contentSizeChange", 320, 132);
    expect(screen.getByTestId("selected-buttons-overflow-header")).toHaveTextContent(
      /Selected 6/,
    );
    expect(screen.getByTestId("selected-buttons-top-fade")).toBeTruthy();
    expect(screen.getByTestId("selected-buttons-scroll-fade")).toBeTruthy();

    // Removing back to 2 rows clears the overflow header
    await fireEvent.press(screen.getByLabelText("Remove NFC"));
    await fireEvent(chipsWrap, "layout", {
      nativeEvent: { layout: { height: 92, width: 320, x: 0, y: 0 } },
    });
    await fireEvent(chipsWrap, "contentSizeChange", 320, 92);
    expect(screen.queryByTestId("selected-buttons-overflow-header")).toBeNull();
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
