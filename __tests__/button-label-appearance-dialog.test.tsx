import { ButtonAppearanceSheet } from "@/features/quick-panel/customize/components/ButtonAppearanceSheet";
import { useButtonAppearanceDraft } from "@/features/quick-panel/customize/hooks/useButtonAppearanceDraft";
import {
  defaultButtonIdentifierAppearance,
  type ButtonIdentifierAppearance,
} from "@/features/quick-panel/model/button-identifier-color";
import type { QuickPanelPreset } from "@/features/quick-panel/model/types";
import { ThemeProvider } from "@/theme";
import { act, fireEvent, render, renderHook } from "@testing-library/react-native";
import { Appearance, Keyboard, StyleSheet } from "react-native";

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
  mode: "advanced",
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
  const event = { nativeEvent: { locationX: percent + 12 } };
  await fireEvent(slider, "responderGrant", event);
  await fireEvent(slider, "responderRelease", event);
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

    // E1/E2: Open pencil HEX editor, validate invalid then valid 6-digit HEX
    await fireEvent.press(screen.getByTestId("appearance-hex-trigger"));
    expect(screen.getByTestId("appearance-hex-editor")).toBeTruthy();
    expect(screen.getByText("Use six digits from 0–9 and A–F.")).toBeTruthy();

    const hexInput = screen.getByTestId("button-identifier-hex-input");
    await fireEvent.changeText(hexInput, "#D5BF");
    expect(screen.getByText("Enter six digits from 0–9 and A–F.")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("button-appearance-confirm"));
    expect(onConfirm).not.toHaveBeenCalled();

    await fireEvent.changeText(hexInput, "#d5bdf7");
    expect(screen.getByText("Use six digits from 0–9 and A–F.")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("appearance-hex-done"));

    // Adjust Circle opacity to 82%
    await slideOpacity(screen, 82);
    expect(screen.getByText("82%")).toBeTruthy();

    // D4: Edit Icon part independently
    await fireEvent.press(screen.getByTestId("appearance-part-icon"));
    expect(screen.getByText("Icon color")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("appearance-hex-trigger"));
    await fireEvent.changeText(
      screen.getByTestId("button-identifier-hex-input"),
      "#2E1C45",
    );
    await fireEvent.press(screen.getByTestId("appearance-hex-done"));
    await slideOpacity(screen, 100);

    // D5: Edit Label part independently
    await fireEvent.press(screen.getByTestId("appearance-part-label"));
    expect(screen.getByText("Label color")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("appearance-hex-trigger"));
    await fireEvent.changeText(
      screen.getByTestId("button-identifier-hex-input"),
      "#FFDAA8",
    );
    await fireEvent.press(screen.getByTestId("appearance-hex-done"));
    await slideOpacity(screen, 95);

    // Confirm commits independent per-part colors and opacities with no group fade
    await fireEvent.press(screen.getByTestId("button-appearance-confirm"));
    expect(onConfirm).toHaveBeenCalledWith({
      circle: { color: "#D5BDF7", opacity: 82 },
      icon: { color: "#2E1C45", opacity: 100 },
      label: { color: "#FFDAA8", opacity: 95 },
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
    expect(screen.getByText("Circle")).toBeTruthy();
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
        icon: { color: "#FFFFFF", opacity: 70 },
        label: { color: "#666666", opacity: 70 },
      });
    } finally {
      getSpy.mockRestore();
      addSpy.mockRestore();
    }
  });
});
