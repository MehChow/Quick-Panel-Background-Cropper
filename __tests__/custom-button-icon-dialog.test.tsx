import { CustomButtonIconDialog } from "@/features/quick-panel/calibration/advanced/components/CustomButtonIconDialog";
import {
  buttonLabelCatalog,
  customButtonIconChoices,
} from "@/features/quick-panel/model/button-labels";
import { ThemeProvider } from "@/theme";
import { act, fireEvent, render } from "@testing-library/react-native";
import { State } from "react-native-gesture-handler";
import {
  fireGestureHandler,
  getByGestureTestId,
} from "react-native-gesture-handler/jest-utils";

const iconLabels: Record<string, string> = {
  "advancedCalibration.customIconZap": "Zap",
  "advancedCalibration.customIconStar": "Star",
  "advancedCalibration.customIconSparkles": "Sparkles",
  "advancedCalibration.customIconCircle": "Circle",
  "advancedCalibration.customIconMusic": "Music",
  "advancedCalibration.customIconGamepad": "Gamepad",
  "advancedCalibration.customIconGlobe": "Globe",
  "advancedCalibration.customIconSliders": "Sliders",
  "advancedCalibration.customIconHeart": "Heart",
  "advancedCalibration.customIconBell": "Bell",
  "advancedCalibration.customIconBookmark": "Bookmark",
  "advancedCalibration.customIconBriefcase": "Briefcase",
  "advancedCalibration.customIconCalendar": "Calendar",
  "advancedCalibration.customIconCar": "Car",
  "advancedCalibration.customIconCloud": "Cloud",
  "advancedCalibration.customIconCoffee": "Coffee",
  "advancedCalibration.customIconGift": "Gift",
  "advancedCalibration.customIconKey": "Key",
  "advancedCalibration.customIconLightbulb": "Lightbulb",
  "advancedCalibration.customIconPalette": "Palette",
  "advancedCalibration.customIconRocket": "Rocket",
  "advancedCalibration.customIconFlag": "Flag",
  "advancedCalibration.customIconShoppingBag": "Shopping Bag",
  "advancedCalibration.customIconTimer": "Timer",
  "advancedCalibration.customIconDarkMode": "Dark mode",
  "advancedCalibration.customIconSound": "Sound",
  "advancedCalibration.customIconVibrate": "Vibrate",
  "advancedCalibration.customIconMute": "Mute",
};

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, string | number>) => {
      const map: Record<string, string> = {
        "advancedCalibration.customIconPresetTab": "Preset",
        "advancedCalibration.customIconOtherTab": "Generic",
        "advancedCalibration.customIconDialogTitle": "Choose a Button icon",
        "advancedCalibration.customIconDialogBody": `Pick an icon for “${options?.label ?? ""}” to identify it during alignment and customization.`,
        "advancedCalibration.addCustomButtonLabel": `Add “${options?.label ?? ""}”`,
        "advancedCalibration.customIconGridCount": `SHOWING ${options?.visible ?? 0} OF ${options?.total ?? 0}`,
        ...iconLabels,
      };
      return map[key] ?? key;
    },
  }),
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

describe("CustomButtonIconDialog (Q5)", () => {
  it("selects an icon and commits only when the Add CTA is pressed", async () => {
    const onSelect = jest.fn();
    const screen = await render(
      <ThemeProvider>
        <CustomButtonIconDialog
          label="Shazam"
          onClose={jest.fn()}
          onSelect={onSelect}
          open
        />
      </ThemeProvider>,
    );

    expect(screen.getByText("Choose a Button icon")).toBeTruthy();
    expect(screen.getByText("SHOWING 12 OF 32")).toBeTruthy();

    // Pressing Add before selecting an icon does nothing
    await fireEvent.press(screen.getByTestId("custom-button-icon-confirm"));
    expect(onSelect).not.toHaveBeenCalled();

    // Selecting a preset icon enables Add “Shazam”
    await fireEvent.press(screen.getByLabelText("buttonLabels.wi-fi"));
    expect(onSelect).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("custom-button-icon-confirm"));
    expect(onSelect).toHaveBeenCalledWith("wifi");
  });

  it.each([
    ["Music", "music"],
    ["Dark mode", "moon"],
    ["Sound", "volume-2"],
    ["Vibrate", "volume-1"],
    ["Mute", "volume-x"],
  ])("selects the %s generic icon for Shazam", async (label, iconId) => {
    const onSelect = jest.fn();
    const screen = await render(
      <ThemeProvider>
        <CustomButtonIconDialog
          label="Shazam"
          onClose={jest.fn()}
          onSelect={onSelect}
          open
        />
      </ThemeProvider>,
    );
    await fireEvent.press(screen.getByRole("tab", { name: "Generic (28)" }));
    expect(screen.getByText("SHOWING 12 OF 28")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText(label));
    await fireEvent.press(screen.getByTestId("custom-button-icon-confirm"));
    expect(onSelect).toHaveBeenCalledWith(iconId);
  });

  it("closes without selecting when dismissed", async () => {
    const onClose = jest.fn();
    const onSelect = jest.fn();
    const screen = await render(
      <ThemeProvider>
        <CustomButtonIconDialog
          label="Shazam"
          onClose={onClose}
          onSelect={onSelect}
          open
        />
      </ThemeProvider>,
    );

    await fireEvent.press(screen.getByLabelText("buttonLabels.wi-fi"));
    await fireEvent.press(
      screen.getByTestId("custom-button-icon-sheet-scrim", {
        includeHiddenElements: true,
      }),
    );

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("restricts drag-to-close to the top header and ignores short drags", async () => {
    const onClose = jest.fn();
    const onSelect = jest.fn();
    const screen = await render(
      <ThemeProvider>
        <CustomButtonIconDialog
          label="Shazam"
          onClose={onClose}
          onSelect={onSelect}
          open
        />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("custom-button-icon-sheet-drag-header")).toBeTruthy();
    const sheet = screen.getByTestId("custom-button-icon-sheet");
    await act(() => sheet.props.onLayout({ nativeEvent: { layout: { height: 480 } } }));

    await fireEvent.press(screen.getByLabelText("buttonLabels.wi-fi"));
    await act(async () => {
      fireGestureHandler(getByGestureTestId("custom-button-icon-sheet-drag-header-pan"), [
        { state: State.BEGAN, translationY: 0, velocityY: 0 },
        { state: State.ACTIVE, translationY: 90, velocityY: 0 },
        { state: State.END, translationY: 90, velocityY: 0 },
      ]);
    });
    expect(onClose).not.toHaveBeenCalled();

    await act(async () => {
      fireGestureHandler(getByGestureTestId("custom-button-icon-sheet-drag-header-pan"), [
        { state: State.BEGAN, translationY: 0, velocityY: 0 },
        { state: State.ACTIVE, translationY: 200, velocityY: 0 },
        { state: State.END, translationY: 200, velocityY: 0 },
      ]);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("renders both catalogs and resets tab and selection for a new label", async () => {
    const onSelect = jest.fn();
    const rendered = await render(
      <ThemeProvider>
        <CustomButtonIconDialog
          label="Shazam"
          onClose={jest.fn()}
          onSelect={onSelect}
          open
        />
      </ThemeProvider>,
    );

    for (const item of buttonLabelCatalog) {
      expect(rendered.getByLabelText(item.translationKey)).toBeTruthy();
    }
    expect(
      rendered.queryByLabelText(customButtonIconChoices[0].translationKey),
    ).toBeNull();

    await fireEvent.press(rendered.getByRole("tab", { name: "Generic (28)" }));
    for (const item of customButtonIconChoices) {
      expect(rendered.getByLabelText(iconLabels[item.translationKey])).toBeTruthy();
    }

    await fireEvent.press(rendered.getByLabelText("Timer"));
    await rendered.rerender(
      <ThemeProvider>
        <CustomButtonIconDialog
          label="Another scene"
          onClose={jest.fn()}
          onSelect={onSelect}
          open
        />
      </ThemeProvider>,
    );

    expect(rendered.getByLabelText("buttonLabels.wi-fi")).toBeTruthy();
    expect(rendered.queryByLabelText("Timer")).toBeNull();
    expect(rendered.getByTestId("preset-button-icon-grid").props.style).toEqual(
      expect.objectContaining({ maxHeight: expect.any(Number) }),
    );
    await fireEvent.press(rendered.getByTestId("custom-button-icon-confirm"));
    expect(onSelect).not.toHaveBeenCalled();
  });
});
