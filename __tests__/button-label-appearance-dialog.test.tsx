import { useButtonCustomizeControls } from "@/features/quick-panel/customize/hooks/useButtonCustomizeControls";
import {
  loadButtonCustomizeSettings,
  saveButtonCustomizeSettings,
  saveCombinedButtonImageIntensity,
} from "@/features/quick-panel/store/preferences-storage";
import { ButtonAppearanceSheet } from "@/features/quick-panel/customize/components/ButtonAppearanceSheet";
import { CheckerboardOpacitySlider } from "@/features/quick-panel/customize/components/CheckerboardOpacitySlider";
import { useButtonAppearanceDraft } from "@/features/quick-panel/customize/hooks/useButtonAppearanceDraft";
import {
  defaultButtonIdentifierAppearance,
  type ButtonIdentifierAppearance,
} from "@/features/quick-panel/model/button-identifier-color";
import type { QuickPanelPreset } from "@/features/quick-panel/model/types";
import { ThemeProvider } from "@/theme";
import { act, fireEvent, render, renderHook } from "@testing-library/react-native";
import { Appearance, Keyboard, StyleSheet } from "react-native";
import { GestureHandlerRootView, State } from "react-native-gesture-handler";
import {
  fireGestureHandler,
  getByGestureTestId,
} from "react-native-gesture-handler/jest-utils";

const mockSetColor = jest.fn();

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 40, bottom: 24, left: 0, right: 0 }),
}));

jest.mock("@react-native-vector-icons/lucide", () => {
  const React = jest.requireActual("react");
  const { Text } = jest.requireActual("react-native");
  return {
    Lucide: ({ name, ...props }: { name: string }) =>
      React.createElement(Text, { ...props, testID: `lucide-${name}` }, name),
  };
});

jest.mock("react-i18next", () => ({
  ...jest.requireActual("react-i18next"),
  useTranslation: () => ({
    t: (key: string, values?: Record<string, string | number>) => {
      const strings: Record<string, string> = {
        "common.cancel": "Cancel",
        "common.confirm": "Confirm",
        "customize.appearanceRowTitle": "Appearance",
        "customize.appearanceAllButtons": "All Buttons",
        "customize.appearanceFullPreview": "Full preview",
        "customize.appearanceFullPreviewSubtitle": "Appearance draft",
        "customize.appearanceFullPreviewNote":
          "Changes apply to all Buttons after you confirm.",
        "customize.appearanceBackToSheet": "Back to appearance",
        "customize.appearanceTabQuick": "Quick",
        "customize.appearanceTabParts": "Parts",
        "customize.appearanceCircleAndLabel": "Circle and label",
        "customize.appearancePartCircle": "Circle",
        "customize.appearancePartIcon": "Icon",
        "customize.appearancePartLabel": "Label",
        "customize.appearanceCircleColor": "Circle color",
        "customize.appearanceIconColor": "Icon color",
        "customize.appearanceLabelColor": "Label color",
        "customize.appearanceOpacityAllParts": "Opacity for all parts",
        "customize.appearanceCircleOpacity": "Circle opacity",
        "customize.appearanceIconOpacity": "Icon opacity",
        "customize.appearanceLabelOpacity": "Label opacity",
        "customize.appearanceOpacityHidden": "0% · Hidden",
        "customize.appearanceCircleHiddenHint":
          "Circle hidden — raise opacity to preview color",
        "customize.appearanceIconHiddenHint":
          "Icon hidden — raise opacity to preview color",
        "customize.appearanceLabelHiddenHint":
          "Label hidden — raise opacity to preview color",
        "customize.appearanceCustomInParts": "Custom in Parts",
        "customize.appearanceOpacityByPart": "Opacity by part",
        "customize.appearanceMatchOpacity": "Match opacity",
        "customize.appearanceSetOpacity": "Set opacity for all",
        "customize.appearanceMixed": "Mixed",
        "customize.appearanceMatchBack": "Back",
        "customize.appearanceUndo": "Undo",
        "customize.appearanceDefaultsRestored": "Defaults restored",
        "customize.appearanceRestoreDefaults": "Restore defaults",
        "customize.appearanceHexHelper": "Use six digits from 0–9 and A–F.",
        "customize.appearanceHexInvalid": "Enter six digits from 0–9 and A–F.",
        "customize.appearanceHexDone": "Done editing HEX",
        "customize.buttonIdentifierBackgroundLight": "Light",
        "customize.buttonIdentifierBackgroundDark": "Dark",
        "customize.buttonIdentifierBrightness": "Brightness",
        "customize.buttonIdentifierHex": "HEX color",
        "customize.buttonIdentifierColorWheel": "Label color wheel",
        "customize.buttonAppearanceNext": "Next Button",
        "customize.buttonAppearancePrevious": "Previous Button",
        "customize.buttonAppearancePreview": "{{label}} appearance preview",
        "customize.buttonAppearanceOverallPreviewClose":
          "Close full layout preview",
        "customize.buttonAppearanceUnavailable": "Preview unavailable",
        "customize.buttonAppearanceUnavailableHint":
          "Reopen Appearance to try again.",
      };
      return (strings[key] ?? key).replace(/\{\{(\w+)\}\}/g, (_, name) =>
        String(values?.[name] ?? `{{${name}}}`),
      );
    },
  }),
}));

jest.mock("reanimated-color-picker", () => {
  const React = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  const pickerValues = {
    alphaValue: { value: 1 },
    brightnessValue: { value: 66 },
  };
  const Picker = React.forwardRef(
    (
      props: { children: React.ReactNode },
      ref: React.ForwardedRef<{ setColor: (color: string, duration?: number) => void }>,
    ) => {
      React.useImperativeHandle(ref, () => ({ setColor: mockSetColor }));
      return React.createElement(
        View,
        { ...props, children: undefined, testID: "mock-color-picker" },
        props.children,
      );
    },
  );
  const part = (testID: string) => (props: Record<string, unknown>) =>
    React.createElement(View, { ...props, testID });
  const colorKit = {
    HEX: (value: string) => value.slice(0, 7),
    runOnUI: () => colorKit,
  };
  return {
    __esModule: true,
    default: Picker,
    BrightnessSlider: part("mock-brightness"),
    Panel3: part("mock-panel"),
    colorKit,
    useColorPickerContext: () => pickerValues,
  };
});

jest.mock(
  "@/features/quick-panel/customize/components/FocusedButtonAppearancePreview",
  () => {
    const React = jest.requireActual("react");
    const { View } = jest.requireActual("react-native");
    return {
      APPEARANCE_PREVIEW_STAGE_HEIGHT: 96,
      FocusedButtonAppearancePreview: (props: Record<string, unknown>) =>
        React.createElement(View, { ...props, testID: "focused-button-preview" }),
    };
  },
);

jest.mock(
  "@/features/quick-panel/customize/components/QuickPanelPreview",
  () => {
    const React = jest.requireActual("react");
    const { View } = jest.requireActual("react-native");
    return {
      QuickPanelPreview: (props: Record<string, unknown>) =>
        React.createElement(View, { ...props, testID: "overall-preview-panel" }),
    };
  },
);

const preset: QuickPanelPreset = {
  id: "buttons",
  label: "Buttons",
  width: 300,
  height: 600,
  customizationArea: { x: 0, y: 0, width: 300, height: 600, radius: 0 },
  panels: {
    brightness: {
      id: "brightness",
      label: "Brightness",
      fileName: "01-control-brightness.png",
      family: "control",
      rect: { x: 0, y: 0, width: 300, height: 80, radius: 40 },
    },
    "button-1": {
      id: "button-1",
      label: "Wi-Fi",
      fileName: "02-button-wi-fi.png",
      family: "button",
      rect: { x: 0, y: 100, width: 160, height: 80, radius: 40 },
      buttonIdentifier: {
        columnSpan: 2,
        iconName: "wifi",
        referenceCellSize: 80,
        rowSpan: 1,
      },
    },
    "button-2": {
      id: "button-2",
      label: "Bluetooth",
      fileName: "03-button-bluetooth.png",
      family: "button",
      rect: { x: 0, y: 200, width: 160, height: 160, radius: 40 },
      buttonIdentifier: {
        columnSpan: 2,
        iconName: "bluetooth",
        referenceCellSize: 80,
        rowSpan: 2,
      },
    },
    "button-3": {
      id: "button-3",
      label: "Smart View",
      fileName: "04-button-smart-view.png",
      family: "button",
      rect: { x: 100, y: 200, width: 100, height: 100, radius: 50 },
      buttonIdentifier: {
        columnSpan: 1,
        iconName: "panels-top-left",
        referenceCellSize: 100,
        rowSpan: 1,
      },
    },
  },
  visualOrder: ["brightness", "button-1", "button-2", "button-3"],
  goodLockOrder: ["brightness", "button-1", "button-2", "button-3"],
};

const emptyPreset: QuickPanelPreset = {
  ...preset,
  panels: {},
  visualOrder: [],
  goodLockOrder: [],
};

const mixedAppearance: ButtonIdentifierAppearance = {
  circle: { color: "#D5BDF7", opacity: 82 },
  icon: { color: "#2E1C45", opacity: 100 },
  label: { color: "#FFDAA8", opacity: 95 },
};

const savedAppearance: ButtonIdentifierAppearance = {
  circle: { color: "#FFFFFF", opacity: 72 },
  icon: { color: "#13767F", opacity: 72 },
  label: { color: "#FFFFFF", opacity: 72 },
};

const baseProps = {
  appearance: defaultButtonIdentifierAppearance,
  buttonIdentifierContentMode: "both" as const,
  identifierPositions: { horizontal: 0.5, vertical: 0.5 },
  image: { uri: "file://image", width: 100, height: 100 },
  imageOpacity: 0.78,
  onCancel: jest.fn(),
  onConfirm: jest.fn(),
  open: true,
  preset,
  previewUri: "file://preview",
  transform: { x: 0, y: 0, scale: 1 },
};

async function slideOpacity(
  screen: Awaited<ReturnType<typeof render>>,
  percent: number,
) {
  const slider = screen.getByTestId("appearance-opacity-slider");
  await act(() => slider.props.onLayout({ nativeEvent: { layout: { width: 124 } } }));
  const x = percent + 12;
  await act(async () => {
    fireGestureHandler(getByGestureTestId("appearance-opacity-slider-gesture"), [
      { state: State.BEGAN, x },
      { state: State.ACTIVE, x },
      { state: State.END, x },
    ]);
  });
}

describe("ButtonAppearanceSheet (2.0 per-part appearance)", () => {
  beforeEach(() => jest.clearAllMocks());

  it("shares one transactional draft across Quick presets, Parts editing, HEX validation and Confirm (D1-D5, E1-E2)", async () => {
    const onConfirm = jest.fn();
    const screen = await render(
      <ButtonAppearanceSheet {...baseProps} onConfirm={onConfirm} />,
    );

    expect(screen.getByText("Appearance")).toBeTruthy();
    expect(screen.getByText("All Buttons")).toBeTruthy();
    expect(screen.getByText("Circle and label")).toBeTruthy();
    expect(screen.getByText("Opacity for all parts")).toBeTruthy();
    expect(screen.getByText("70%")).toBeTruthy();

    // D1: Select Light preset -> sets Circle and Label to #FFFFFF while keeping Icon #FFFFFF
    await fireEvent.press(screen.getByTestId("appearance-preset-light"));
    expect(
      screen.getByTestId("appearance-preset-light").props.accessibilityState,
    ).toEqual({ selected: true });

    // D3: Switch to Parts -> Circle, Icon, Label segments with live swatches
    await fireEvent.press(screen.getByTestId("appearance-tab-parts"));
    expect(screen.getByTestId("appearance-part-circle")).toBeTruthy();
    expect(screen.getByTestId("appearance-part-icon")).toBeTruthy();
    expect(screen.getByTestId("appearance-part-label")).toBeTruthy();
    expect(screen.getByText("Circle color")).toBeTruthy();
    expect(screen.getByText("Circle opacity")).toBeTruthy();

    // E1/E2: Open stacked HEX bottom sheet, validate invalid then valid 6-digit HEX;
    // Confirming HEX applies to Circle and returns to Appearance without closing Appearance.
    await fireEvent.press(screen.getByTestId("appearance-hex-trigger"));
    expect(screen.getByTestId("appearance-hex-editor")).toBeTruthy();
    expect(screen.getByText("Use six digits from 0–9 and A–F.")).toBeTruthy();
    expect(screen.queryByTestId("appearance-hex-done")).toBeNull();
    expect(screen.queryByTestId("appearance-restore-defaults")).toBeNull();

    const hexInput = screen.getByTestId("button-identifier-hex-input");
    await fireEvent.changeText(hexInput, "#D5BF");
    expect(screen.getByText("Enter six digits from 0–9 and A–F.")).toBeTruthy();
    expect(
      screen.getByTestId("appearance-hex-error-icon", {
        includeHiddenElements: true,
      }),
    ).toBeTruthy();
    await fireEvent.press(screen.getByTestId("appearance-hex-confirm"));
    expect(screen.getByTestId("appearance-hex-editor")).toBeTruthy();
    expect(onConfirm).not.toHaveBeenCalled();

    await fireEvent.changeText(hexInput, "#d5bdf7");
    expect(screen.getByText("Use six digits from 0–9 and A–F.")).toBeTruthy();
    expect(
      screen.queryByTestId("appearance-hex-error-icon", {
        includeHiddenElements: true,
      }),
    ).toBeNull();
    await fireEvent.press(screen.getByTestId("appearance-hex-confirm"));
    expect(screen.queryByTestId("appearance-hex-editor")).toBeNull();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByTestId("appearance-part-circle")).toBeTruthy();

    // Adjust Circle opacity to 82%
    await slideOpacity(screen, 82);
    expect(screen.getByText("82%")).toBeTruthy();

    // D4: Edit Icon part independently via stacked HEX sheet
    await fireEvent.press(screen.getByTestId("appearance-part-icon"));
    expect(screen.getByText("Icon color")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("appearance-hex-trigger"));
    await fireEvent.changeText(
      screen.getByTestId("button-identifier-hex-input"),
      "#2E1C45",
    );
    await fireEvent.press(screen.getByTestId("appearance-hex-confirm"));
    expect(onConfirm).not.toHaveBeenCalled();
    await slideOpacity(screen, 100);

    // D5: Edit Label part independently via stacked HEX sheet
    await fireEvent.press(screen.getByTestId("appearance-part-label"));
    expect(screen.getByText("Label color")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("appearance-hex-trigger"));
    await fireEvent.changeText(
      screen.getByTestId("button-identifier-hex-input"),
      "#FFDAA8",
    );
    await fireEvent.press(screen.getByTestId("appearance-hex-confirm"));
    expect(onConfirm).not.toHaveBeenCalled();
    await slideOpacity(screen, 95);

    // Confirm commits independent per-part colors and opacities with no group fade
    await fireEvent.press(screen.getByTestId("button-appearance-confirm"));
    expect(onConfirm).toHaveBeenCalledWith({
      circle: { color: "#D5BDF7", opacity: 82 },
      icon: { color: "#2E1C45", opacity: 100 },
      label: { color: "#FFDAA8", opacity: 95 },
    });
  });

  it("keeps mixed values until a real adjustment, including no-op, interruption and both Back paths", async () => {
    const screen = await render(<ButtonAppearanceSheet {...baseProps} appearance={mixedAppearance} />);
    const back = () => act(() =>
      screen.container.queryAll(node => node.type === "Modal")[0].props.onRequestClose(),
    );
    const preview = () => screen.getByTestId("focused-button-preview").props;
    expect(screen.getByText("Custom in Parts")).toBeTruthy();
    for (const preset of ["light", "dark"]) {
      expect(screen.getByTestId("appearance-preset-" + preset).props.accessibilityState.selected).toBe(false);
    }
    await fireEvent.press(screen.getByText("Match opacity"));
    expect(screen.getByText("Mixed")).toBeTruthy();
    expect(screen.getByTestId("appearance-opacity-slider").props.accessibilityValue.now).toBe(100);
    await slideOpacity(screen, 100);
    expect(screen.queryByText("Undo")).toBeNull();
    expect(preview().animatedAppearance.circleOpacity.value).toBe(0.82);
    const live = preview().animatedAppearance;
    const gesture = getByGestureTestId("appearance-opacity-slider-gesture");
    const observedLive: number[] = [];
    const originalSetter = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(live.labelOpacity),
      "value",
    );
    let currentLabelOpacity = live.labelOpacity.value;
    Object.defineProperty(live.labelOpacity, "value", {
      configurable: true,
      get: () => currentLabelOpacity,
      set: (next: number) => {
        currentLabelOpacity = next;
        observedLive.push(next);
      },
    });
    try {
      await act(async () => {
        fireGestureHandler(gesture, [
          { state: State.BEGAN, x: 82 },
          { state: State.ACTIVE, x: 82 },
          { state: State.CANCELLED, x: 82 },
        ]);
      });
    } finally {
      if (originalSetter) {
        Object.defineProperty(live.labelOpacity, "value", originalSetter);
      } else {
        delete (live.labelOpacity as { value?: number }).value;
        live.labelOpacity.value = currentLabelOpacity;
      }
    }
    expect(observedLive).toContain(0.7);
    expect(preview().animatedAppearance.labelOpacity.value).toBe(0.95);
    expect(screen.getByTestId("button-appearance-scroll").props.scrollEnabled).toBe(true);
    await fireEvent.press(screen.getByText("Back"));
    await fireEvent.press(screen.getByText("Match opacity"));
    await back();
    expect(baseProps.onCancel).not.toHaveBeenCalled();
    for (const value of ["82%", "100%", "95%"]) expect(screen.getByText(value)).toBeTruthy();
    await fireEvent.press(screen.getByText("Confirm"));
    expect(baseProps.onConfirm).toHaveBeenCalledWith(mixedAppearance);
  });

  it("undoes a reset to the matched draft, then restores only individual opacities after later color edits", async () => {
    const screen = await render(<ButtonAppearanceSheet {...baseProps} appearance={mixedAppearance} />);
    await fireEvent.press(screen.getByText("Match opacity"));
    await slideOpacity(screen, 70);
    const preview = () => screen.getByTestId("focused-button-preview").props;
    expect(Object.values<ButtonIdentifierAppearance["icon"]>(preview().appearance).map(p => p.opacity))
      .toEqual([70, 70, 70]);
    await slideOpacity(screen, 45);
    await fireEvent.press(screen.getByTestId("appearance-preset-light"));
    const before = preview().appearance;
    await fireEvent.press(screen.getByText("Restore defaults"));
    expect(preview().appearance).toEqual(defaultButtonIdentifierAppearance);
    expect(screen.getByText("Defaults restored")).toBeTruthy();
    await fireEvent.press(screen.getByText("Undo"));
    expect(preview().appearance).toEqual(before);
    await fireEvent.press(screen.getByText("Undo"));
    expect(preview()).toMatchObject({
      transform: baseProps.transform, identifierPositions: baseProps.identifierPositions,
      buttonPanelOpacity: baseProps.imageOpacity,
    });
    await fireEvent.press(screen.getByText("Confirm"));
    expect(baseProps.onConfirm).toHaveBeenCalledWith({
      circle: { color: "#FFFFFF", opacity: 82 },
      icon: mixedAppearance.icon,
      label: { color: "#FFFFFF", opacity: 95 },
    });
  });

  it("restores only the selected part and recovers committed zero brightness hue on Undo", async () => {
    const hook = await renderHook(() => useButtonAppearanceDraft(mixedAppearance, "both"));
    const draft = () => hook.result.current;
    draft().pickerRef.current = { setColor: mockSetColor };
    await act(() => draft().handleTabChange("parts"));
    await act(() => draft().handlePartSelect("label"));
    await act(() => draft().openHexEditor());
    await act(() => draft().handleHexChange("#000000"));
    await act(() => draft().confirmHexEditor());
    const black = draft().readConfirmedAppearance();
    const hsv = mockSetColor.mock.lastCall[0];
    await act(() => draft().handleRestoreDefaults());
    expect(draft().confirmDisabled).toBe(false);
    expect(draft().draft).toEqual({ ...mixedAppearance, label: defaultButtonIdentifierAppearance.label });
    await act(() => draft().undoDefaults?.());
    expect(draft().draft).toEqual(black);
    expect(draft().hexText).toBe("#000000");
    expect(draft().confirmDisabled).toBe(false);
    expect(mockSetColor).toHaveBeenLastCalledWith(hsv, 0);
    expect(draft().undoDefaults).toBeUndefined();
  });

  it("scopes stacked HEX sheet Cancel, backdrop, Back and keyboard submit to HEX editing without closing Appearance", async () => {
    const onCancel = jest.fn();
    const onConfirm = jest.fn();
    const screen = await render(
      <ThemeProvider>
        <ButtonAppearanceSheet
          {...baseProps}
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      </ThemeProvider>,
    );

    // Quick tab edits Icon color (#FFFFFF)
    await fireEvent.press(screen.getByTestId("appearance-hex-trigger"));
    expect(screen.getByTestId("appearance-hex-editor")).toBeTruthy();
    expect(screen.getByText("Icon color")).toBeTruthy();

    // Underlying Appearance sheet stays visibly mounted (not display:none) while inert
    const rootStyle = StyleSheet.flatten(
      screen.getByTestId("button-appearance-root", { includeHiddenElements: true }).props.style,
    );
    expect(rootStyle.display).toBeUndefined();
    expect(
      screen.getByTestId("button-appearance-root", { includeHiddenElements: true }).props.pointerEvents,
    ).toBe("none");

    // Valid typed HEX updates live swatch without altering Appearance draft until Confirm
    const input = screen.getByTestId("button-identifier-hex-input");
    await fireEvent.changeText(input, "#12AB34");
    expect(
      StyleSheet.flatten(screen.getByTestId("appearance-hex-swatch").props.style).backgroundColor,
    ).toBe("#12AB34");

    // Cancel closes ONLY the HEX sheet and discards #12AB34
    await fireEvent.press(screen.getByTestId("appearance-hex-cancel"));
    expect(screen.queryByTestId("appearance-hex-editor")).toBeNull();
    expect(onCancel).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(
      screen.getByTestId("focused-button-preview").props.appearance.icon.color,
    ).toBe("#FFFFFF");

    // Backdrop dismissal also closes ONLY the HEX sheet and discards valid input
    await fireEvent.press(screen.getByTestId("appearance-hex-trigger"));
    await fireEvent.changeText(
      screen.getByTestId("button-identifier-hex-input"),
      "#ABCDEF",
    );
    await fireEvent.press(screen.getByTestId("appearance-hex-backdrop"));
    expect(screen.queryByTestId("appearance-hex-editor")).toBeNull();
    expect(onCancel).not.toHaveBeenCalled();
    expect(
      screen.getByTestId("focused-button-preview").props.appearance.icon.color,
    ).toBe("#FFFFFF");

    // Keyboard submit ignores invalid HEX, then commits valid HEX and keeps Appearance open
    await fireEvent.press(screen.getByTestId("appearance-hex-trigger"));
    const secondInput = screen.getByTestId("button-identifier-hex-input");
    await fireEvent.changeText(secondInput, "#12");
    expect(
      StyleSheet.flatten(screen.getByTestId("appearance-hex-swatch").props.style).backgroundColor,
    ).toBe("#FFFFFF");
    await fireEvent(secondInput, "submitEditing");
    expect(screen.getByTestId("appearance-hex-editor")).toBeTruthy();

    await fireEvent.changeText(secondInput, "#13767F");
    await fireEvent(secondInput, "submitEditing");
    expect(screen.queryByTestId("appearance-hex-editor")).toBeNull();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(
      screen.getByTestId("focused-button-preview").props.appearance.icon.color,
    ).toBe("#13767F");

    // Confirming outer Appearance sheet now persists #13767F
    await fireEvent.press(screen.getByTestId("button-appearance-confirm"));
    expect(onConfirm).toHaveBeenCalledWith({
      ...defaultButtonIdentifierAppearance,
      icon: { color: "#13767F", opacity: 70 },
    });
  });

  it.each([
    { scheme: "dark" as const, width: 320, expectedSurface: "#1B1822" },
    { scheme: "light" as const, width: 390, expectedSurface: "#FFF9EF" },
    { scheme: "light" as const, width: 600, expectedSurface: "#FFF9EF" },
  ])(
    "renders the stacked HEX sheet cleanly in $scheme theme at $width dp width",
    async ({ scheme, width, expectedSurface }) => {
      const schemeSpy = jest
        .spyOn(Appearance, "getColorScheme")
        .mockReturnValue(scheme);
      const dimsSpy = jest
        .spyOn(require("react-native"), "useWindowDimensions")
        .mockReturnValue({ fontScale: 1, height: 844, scale: 3, width });
      try {
        const screen = await render(
          <ThemeProvider>
            <ButtonAppearanceSheet {...baseProps} />
          </ThemeProvider>,
        );
        await fireEvent.press(screen.getByTestId("appearance-hex-trigger"));
        const sheetStyle = StyleSheet.flatten(
          screen.getByTestId("appearance-hex-editor").props.style,
        );
        expect(sheetStyle.backgroundColor).toBe(expectedSurface);
        expect(sheetStyle.maxWidth).toBe(520);
        expect(screen.getByTestId("appearance-hex-cancel")).toBeTruthy();
        expect(screen.getByTestId("appearance-hex-confirm")).toBeTruthy();
      } finally {
        dimsSpy.mockRestore();
        schemeSpy.mockRestore();
      }
    },
  );

  it.each(["cancel", "back", "backdrop"])("discards reset and match on %s", async exit => {
    const screen = await render(<ButtonAppearanceSheet {...baseProps} appearance={mixedAppearance} />);
    await fireEvent.press(screen.getByText("Match opacity"));
    await slideOpacity(screen, 70);
    await fireEvent.press(screen.getByText("Restore defaults"));
    if (exit === "back") {
      await act(() => screen.container.queryAll(node => node.type === "Modal")[0].props.onRequestClose());
    } else {
      await fireEvent.press(screen.getByTestId("button-appearance-" + exit));
    }
    expect(baseProps.onConfirm).not.toHaveBeenCalled();
    expect(baseProps.onCancel).toHaveBeenCalledTimes(1);
  });

  it("ignores hidden Label differences and keeps the current preset when only opacity differs", async () => {
    const appearance = {
      ...defaultButtonIdentifierAppearance,
      label: { color: "#123456", opacity: 14 },
    };
    const screen = await render(
      <ButtonAppearanceSheet {...baseProps} buttonIdentifierContentMode="icon" appearance={appearance} />,
    );
    expect(screen.queryByText("Match opacity")).toBeNull();
    expect(screen.queryByText("Custom in Parts")).toBeNull();
    await fireEvent.press(screen.getByText("Parts"));
    await slideOpacity(screen, 47);
    await fireEvent.press(screen.getByText("Quick"));
    expect(screen.getByText("Match opacity")).toBeTruthy();
    expect(screen.queryByText("Custom in Parts")).toBeNull();
    expect(screen.getByTestId("appearance-preset-dark").props.accessibilityState.selected).toBe(true);
    await fireEvent.press(screen.getByText("Match opacity"));
    expect(screen.getByTestId("appearance-opacity-slider").props.accessibilityValue.now).toBe(70);
    await fireEvent.press(screen.getByText("Restore defaults"));
    await fireEvent.press(screen.getByText("Undo"));
    expect(screen.getByText("Mixed")).toBeTruthy();
    await fireEvent.press(screen.getByText("Confirm"));
    expect(baseProps.onConfirm).toHaveBeenCalledWith({
      ...appearance, circle: { color: "#666666", opacity: 47 },
    });
  });

  it("persists matched visible values only on Confirm across targets without changing hidden Label, placement or intensity", async () => {
    const initial = {
      buttonIdentifierAppearance: mixedAppearance,
      buttonIdentifierContentMode: "icon" as const,
      buttonIdentifierArrangement: "apart" as const,
      horizontalIdentifierPadding: 42,
      horizontalIdentifierPosition: 23,
      verticalIdentifierPosition: 77,
      buttonPanelOpacity: 84,
    };
    saveButtonCustomizeSettings(initial);
    saveCombinedButtonImageIntensity(32);
    const buttons = await renderHook(() => useButtonCustomizeControls(preset, "buttons"));
    const controls = buttons.result.current;
    const screen = await render(
      <ButtonAppearanceSheet
        {...baseProps}
        appearance={controls.buttonIdentifierAppearance}
        buttonIdentifierContentMode={controls.buttonIdentifierContentMode}
        onConfirm={controls.setButtonIdentifierAppearance}
      />,
    );
    expect(screen.queryByText("95%")).toBeNull();
    await fireEvent.press(screen.getByText("Match opacity"));
    await slideOpacity(screen, 70);
    expect(loadButtonCustomizeSettings()).toEqual(initial);
    await fireEvent.press(screen.getByText("Confirm"));
    const combined = await renderHook(() => useButtonCustomizeControls(preset, "combined"));
    expect(combined.result.current).toMatchObject({
      buttonPanelOpacity: 32,
      identifierPositions: controls.identifierPositions,
      buttonIdentifierAppearance: {
        circle: { ...mixedAppearance.circle, opacity: 70 },
        icon: { ...mixedAppearance.icon, opacity: 70 },
        label: mixedAppearance.label,
      },
    });
    expect(loadButtonCustomizeSettings()).toEqual({
      ...initial, buttonIdentifierAppearance: combined.result.current.buttonIdentifierAppearance,
    });
  });

  it("shows 0% hidden circle with checkerboard swatch, dimmed controls and inline recovery cue (D6)", async () => {
    const screen = await render(<ButtonAppearanceSheet {...baseProps} />);
    await fireEvent.press(screen.getByTestId("appearance-tab-parts"));
    const animated = screen.getByTestId("focused-button-preview").props.animatedAppearance;

    await slideOpacity(screen, 0);
    expect(screen.getByText("0% · Hidden")).toBeTruthy();
    expect(
      screen.getByText("Circle hidden — raise opacity to preview color"),
    ).toBeTruthy();
    expect(
      StyleSheet.flatten(
        screen.getByTestId("button-label-picker-gesture-region").props.style,
      ).opacity,
    ).toBe(0.45);
    expect(animated.circleOpacity.value).toBe(0);
    expect(animated.iconOpacity.value).toBe(0.7);
    expect(
      screen.getByTestId("focused-button-preview").props.appearance,
    ).toMatchObject({
      circle: { color: "#666666", opacity: 0 },
      icon: { color: "#FFFFFF", opacity: 70 },
    });
  });

  it("hides Label in Icon mode and preserves hidden label color and opacity through Quick presets and Restore defaults (E5, G6)", async () => {
    const onConfirm = jest.fn();
    const initial: ButtonIdentifierAppearance = {
      circle: { color: "#D5BDF7", opacity: 82 },
      icon: { color: "#13767F", opacity: 100 },
      label: { color: "#FFDAA8", opacity: 95 },
    };
    const screen = await render(
      <ButtonAppearanceSheet
        {...baseProps}
        appearance={initial}
        buttonIdentifierContentMode="icon"
        onConfirm={onConfirm}
      />,
    );

    // G6: Quick shows "Circle" instead of "Circle and label"
    expect(screen.getAllByText("Circle")).toHaveLength(2);
    expect(screen.queryByText("Circle and label")).toBeNull();

    // E5: Parts exposes only Circle and Icon
    await fireEvent.press(screen.getByTestId("appearance-tab-parts"));
    expect(screen.getByTestId("appearance-part-circle")).toBeTruthy();
    expect(screen.getByTestId("appearance-part-icon")).toBeTruthy();
    expect(screen.queryByTestId("appearance-part-label")).toBeNull();

    // Back to Quick -> Light preset + Restore defaults must preserve hidden label
    await fireEvent.press(screen.getByTestId("appearance-tab-quick"));
    await fireEvent.press(screen.getByTestId("appearance-preset-light"));
    await fireEvent.press(screen.getByTestId("appearance-restore-defaults"));
    await fireEvent.press(screen.getByTestId("button-appearance-confirm"));
    expect(onConfirm).toHaveBeenCalledWith({
      circle: { color: "#666666", opacity: 70 },
      icon: { color: "#FFFFFF", opacity: 70 },
      label: { color: "#FFDAA8", opacity: 95 },
    });
  });

  it("preserves exact saved color and retains hue at zero brightness across part switches (G2-G5)", async () => {
    const hook = await renderHook(() =>
      useButtonAppearanceDraft(savedAppearance, "both"),
    );
    hook.result.current.pickerRef.current = { setColor: mockSetColor };

    expect(hook.result.current.hexText).toBe("#13767F");
    expect(hook.result.current.draft).toEqual(savedAppearance);

    await act(() => hook.result.current.handleTabChange("parts"));
    await act(() => hook.result.current.handlePartSelect("icon"));
    expect(hook.result.current.hexText).toBe("#13767F");

    // Drag brightness to 0% -> #000000 while keeping cyan hue (h=185, s=85, v=0)
    await act(() =>
      hook.result.current.handlePickerComplete({
        hex: "#000000",
        hsl: "hsl(185, 100%, 0%)",
        hsla: "hsla(185, 100%, 0%, 1)",
        hsv: "hsv(185, 85%, 0%)",
        hsva: "hsva(185, 85%, 0%, 1)",
        hwb: "hwb(185, 0%, 100%)",
        hwba: "hwba(185, 0%, 100%, 1)",
        rgb: "rgb(0, 0, 0)",
        rgba: "#000000",
      }),
    );
    expect(hook.result.current.draft.icon.color).toBe("#000000");

    // Switch to Circle and back to Icon -> restores hsv(185, 85%, 0%) without losing hue
    await act(() => hook.result.current.handlePartSelect("circle"));
    mockSetColor.mockClear();
    await act(() => hook.result.current.handlePartSelect("icon"));
    expect(mockSetColor).toHaveBeenCalledWith("hsv(185, 85%, 0%)", 0);
  });

  it("handles Full preview, HEX editor, and Android Back dismissal order before cancelling (E6)", async () => {
    const onCancel = jest.fn();
    const dismiss = jest.spyOn(Keyboard, "dismiss");
    try {
      const screen = await render(
        <ButtonAppearanceSheet {...baseProps} onCancel={onCancel} />,
      );

      // 1. Open Full preview -> Android Back closes Full preview first
      await fireEvent.press(screen.getByTestId("button-appearance-full-preview"));
      expect(dismiss).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId("button-appearance-overall-preview-overlay")).toBeTruthy();
      expect(screen.queryByTestId("focused-button-preview")).toBeNull();
      expect(screen.getByText("Changes apply to all Buttons after you confirm.")).toBeTruthy();

      await act(() =>
        screen.container.queryAll((node) => node.type === "Modal")[0].props.onRequestClose(),
      );
      expect(screen.queryByTestId("button-appearance-overall-preview-overlay")).toBeNull();
      expect(screen.getByTestId("focused-button-preview")).toBeTruthy();
      expect(onCancel).not.toHaveBeenCalled();

      // 2. Open HEX editor -> Android Back closes HEX editor before cancelling sheet
      await fireEvent.press(screen.getByTestId("appearance-hex-trigger"));
      expect(screen.getByTestId("appearance-hex-editor")).toBeTruthy();
      await act(() =>
        screen.container.queryAll((node) => node.type === "Modal")[0].props.onRequestClose(),
      );
      expect(screen.queryByTestId("appearance-hex-editor")).toBeNull();
      expect(onCancel).not.toHaveBeenCalled();

      // 3. Android Back on main sheet cancels
      await act(() =>
        screen.container.queryAll((node) => node.type === "Modal")[0].props.onRequestClose(),
      );
      expect(onCancel).toHaveBeenCalledTimes(1);
    } finally {
      dismiss.mockRestore();
    }
  });

  it("keeps E4 unavailable state cancellable, hides Full preview and disables Confirm", async () => {
    const onCancel = jest.fn();
    const onConfirm = jest.fn();
    const screen = await render(
      <ButtonAppearanceSheet
        {...baseProps}
        onCancel={onCancel}
        onConfirm={onConfirm}
        preset={emptyPreset}
      />,
    );

    expect(screen.getByTestId("button-appearance-unavailable")).toBeTruthy();
    expect(screen.queryByTestId("button-appearance-full-preview")).toBeNull();
    expect(screen.queryByTestId("focused-button-preview")).toBeNull();
    await fireEvent.press(screen.getByTestId("button-appearance-confirm"));
    expect(onConfirm).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("button-appearance-cancel"));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("suppresses outer scroll during picker and opacity drags and preserves draft across OS theme switches", async () => {
    let listener: ((prefs: { colorScheme: "dark" | "light" }) => void) | null = null;
    const getSpy = jest.spyOn(Appearance, "getColorScheme").mockReturnValue("dark");
    const addSpy = jest.spyOn(Appearance, "addChangeListener").mockImplementation((cb) => {
      listener = cb as typeof listener;
      return { remove: jest.fn() };
    });

    try {
      const onConfirm = jest.fn();
      const screen = await render(
        <ThemeProvider>
          <ButtonAppearanceSheet {...baseProps} onConfirm={onConfirm} />
        </ThemeProvider>,
      );

      // Picker touch locks outer ScrollView
      const pickerRegion = screen.getByTestId("button-label-picker-gesture-region");
      expect(screen.getByTestId("button-appearance-scroll").props.scrollEnabled).toBe(true);
      await fireEvent(pickerRegion, "touchStart");
      expect(screen.getByTestId("button-appearance-scroll").props.scrollEnabled).toBe(false);
      await fireEvent(pickerRegion, "touchEnd");
      expect(screen.getByTestId("button-appearance-scroll").props.scrollEnabled).toBe(true);

      // Opacity slider uses RNGH Pan (not legacy View Responder) so vertical thumb drift
      // outside the 48 dp strip stays in the slider's coordinate space.
      const opacitySlider = screen.getByTestId("appearance-opacity-slider");
      expect(opacitySlider.props.onResponderMove).toBeUndefined();
      await act(() => opacitySlider.props.onLayout({ nativeEvent: { layout: { width: 124 } } }));
      const opacityGesture = getByGestureTestId("appearance-opacity-slider-gesture");
      const animated = screen.getByTestId("focused-button-preview").props.animatedAppearance;
      await act(async () => {
        fireGestureHandler(opacityGesture, [
          { state: State.BEGAN, x: 52, y: 24 },
          { state: State.ACTIVE, x: 52, y: 24 },
          { state: State.ACTIVE, x: 64, y: -60 },
          { state: State.ACTIVE, x: 88, y: 90 },
          { state: State.END, x: 88, y: 90 },
        ]);
      });
      expect(screen.getByTestId("button-appearance-scroll").props.scrollEnabled).toBe(true);
      expect(screen.getByText("76%")).toBeTruthy();
      expect(animated.circleOpacity.value).toBeCloseTo(0.76, 5);
      expect(animated.iconOpacity.value).toBeCloseTo(0.76, 5);
      expect(animated.labelOpacity.value).toBeCloseTo(0.76, 5);

      // Edit Parts -> Circle opacity 45%, then flip OS theme Dark -> Light mid-draft
      await fireEvent.press(screen.getByTestId("appearance-tab-parts"));
      await slideOpacity(screen, 45);
      expect(screen.getByText("45%")).toBeTruthy();

      await act(() => {
        getSpy.mockReturnValue("light");
        listener?.({ colorScheme: "light" });
      });

      // Draft, tab, selected part, and opacity survive the live OS theme switch
      expect(screen.getByText("Circle opacity")).toBeTruthy();
      expect(screen.getByText("45%")).toBeTruthy();
      await fireEvent.press(screen.getByTestId("button-appearance-confirm"));
      expect(onConfirm).toHaveBeenCalledWith({
        circle: { color: "#666666", opacity: 45 },
        icon: { color: "#FFFFFF", opacity: 76 },
        label: { color: "#666666", opacity: 76 },
      });
    } finally {
      getSpy.mockRestore();
      addSpy.mockRestore();
    }
  });

  it("seeds BrightnessReadout from initialPickerValue without reading brightnessValue during render", async () => {
    const reanimated = jest.requireMock<
      typeof import("react-native-reanimated")
    >("react-native-reanimated");
    const colorPicker = jest.requireMock<
      typeof import("reanimated-color-picker")
    >("reanimated-color-picker");
    const { brightnessValue } = colorPicker.useColorPickerContext();

    let insideAnimatedProps = false;
    let readsOutsideAnimatedProps = 0;
    let currentBrightness = 66;
    const originalDescriptor = Object.getOwnPropertyDescriptor(
      brightnessValue,
      "value",
    );
    const animatedPropsSpy = jest
      .spyOn(reanimated, "useAnimatedProps")
      .mockImplementation((updater: () => object) => {
        insideAnimatedProps = true;
        try {
          return updater();
        } finally {
          insideAnimatedProps = false;
        }
      });

    Object.defineProperty(brightnessValue, "value", {
      configurable: true,
      get() {
        if (!insideAnimatedProps) readsOutsideAnimatedProps += 1;
        return currentBrightness;
      },
      set(next: number) {
        currentBrightness = next;
      },
    });

    try {
      const screen = await render(
        <ButtonAppearanceSheet
          {...baseProps}
          appearance={{
            circle: { color: "#666666", opacity: 70 },
            icon: { color: "#804020", opacity: 70 },
            label: { color: "#666666", opacity: 70 },
          }}
        />,
      );

      expect(
        screen.getByTestId("appearance-brightness-value").props.defaultValue,
      ).toBe("50%");

      const pickerRegion = screen.getByTestId("button-label-picker-gesture-region");
      const picker = screen.getByTestId("mock-color-picker");
      await fireEvent(pickerRegion, "touchStart");
      currentBrightness = 25;
      await act(() => {
        picker.props.onCompleteJS({
          hsv: "hsv(185, 85%, 25%)",
          rgba: "#103F40FF",
        });
      });
      await fireEvent(pickerRegion, "touchEnd");

      expect(readsOutsideAnimatedProps).toBe(0);
      expect(
        screen.getByTestId("appearance-brightness-value").props.defaultValue,
      ).toBe("50%");
      expect(
        screen.getByTestId("appearance-brightness-value").props.animatedProps,
      ).toEqual({ defaultValue: "25%", text: "25%" });
    } finally {
      animatedPropsSpy.mockRestore();
      if (originalDescriptor) {
        Object.defineProperty(brightnessValue, "value", originalDescriptor);
      }
    }
  });

  it("CheckerboardOpacitySlider locks scroll during vertical-drift drags and cancels cleanly on interruption", async () => {
    const onInteractionStart = jest.fn();
    const onInteractionEnd = jest.fn();
    const onLiveChange = jest.fn();
    const onComplete = jest.fn();
    const onCancel = jest.fn();

    const screen = await render(
      <GestureHandlerRootView>
        <ThemeProvider>
          <CheckerboardOpacitySlider
            label="Opacity for all parts"
            onCancel={onCancel}
            onComplete={onComplete}
            onInteractionEnd={onInteractionEnd}
            onInteractionStart={onInteractionStart}
            onLiveChange={onLiveChange}
            testID="opacity-regression"
            value={70}
          />
        </ThemeProvider>
      </GestureHandlerRootView>,
    );

    const slider = screen.getByTestId("opacity-regression");
    expect(slider.props.onResponderMove).toBeUndefined();
    await act(() => slider.props.onLayout({ nativeEvent: { layout: { width: 124 } } }));
    const gesture = getByGestureTestId("opacity-regression-gesture");

    // Drag horizontally with large upward and downward thumb drift: monotonic live updates + single commit
    await act(async () => {
      fireGestureHandler(gesture, [
        { state: State.BEGAN, x: 52, y: 24 },
        { state: State.ACTIVE, x: 64, y: -48 },
        { state: State.ACTIVE, x: 88, y: 72 },
        { state: State.END, x: 88, y: 72 },
      ]);
    });
    expect(onInteractionStart).toHaveBeenCalledTimes(1);
    expect(onInteractionEnd).toHaveBeenCalledTimes(1);
    expect(onLiveChange.mock.calls.map(([v]) => v)).toEqual([40, 52, 76, 76]);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith(76);
    expect(onCancel).not.toHaveBeenCalled();

    // Cancelled gesture reverts via onCancel and still releases scroll lock
    onInteractionStart.mockClear();
    onInteractionEnd.mockClear();
    onLiveChange.mockClear();
    onComplete.mockClear();
    await act(async () => {
      fireGestureHandler(gesture, [
        { state: State.BEGAN, x: 32, y: 24 },
        { state: State.ACTIVE, x: 42, y: -30 },
        { state: State.CANCELLED, x: 42, y: -30 },
      ]);
    });
    expect(onInteractionStart).toHaveBeenCalledTimes(1);
    expect(onInteractionEnd).toHaveBeenCalledTimes(1);
    expect(onLiveChange.mock.calls.map(([v]) => v)).toEqual([20, 30]);
    expect(onComplete).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(1);

    // Quick tap that releases before pan activation still commits via the exclusive Tap fallback
    onLiveChange.mockClear();
    onComplete.mockClear();
    onCancel.mockClear();
    await act(async () => {
      fireGestureHandler(getByGestureTestId("opacity-regression-tap"), [
        { state: State.BEGAN, x: 72, y: 24 },
        { state: State.ACTIVE, x: 72, y: 24 },
        { state: State.END, x: 72, y: 24 },
      ]);
    });
    expect(onLiveChange).toHaveBeenCalledWith(60);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith(60);
    expect(onCancel).not.toHaveBeenCalled();
  });
});
