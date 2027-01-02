import { ButtonPositionSheet, type ButtonPositionSheetProps } from "@/features/quick-panel/customize/components/ButtonPositionSheet";
import type { QuickPanelPreset } from "@/features/quick-panel/model/types";
import { darkTheme, lightTheme } from "@/theme";
import { act, fireEvent, render } from "@testing-library/react-native";
import { Appearance, StyleSheet } from "react-native";
import { State } from "react-native-gesture-handler";
import {
  fireGestureHandler,
  getByGestureTestId,
} from "react-native-gesture-handler/jest-utils";

let capturedPreviewProps: Record<string, unknown> | null = null;

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 40, bottom: 24, left: 0, right: 0 }),
}));
jest.mock("react-i18next", () => ({
  initReactI18next: { init: jest.fn(), type: "3rdParty" },
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));
jest.mock("@react-native-vector-icons/lucide", () => {
  const React = jest.requireActual("react");
  const { Text } = jest.requireActual("react-native");
  return {
    Lucide: ({ name, ...props }: { name: string }) =>
      React.createElement(Text, { ...props, testID: `lucide-${name}` }, name),
  };
});
jest.mock("@/features/quick-panel/customize/components/QuickPanelPreview", () => ({
  QuickPanelPreview: (props: Record<string, unknown>) => {
    capturedPreviewProps = props;
    const React = jest.requireActual("react");
    const { View } = jest.requireActual("react-native");
    return React.createElement(View, { testID: "position-sheet-live-preview" });
  },
}));

const mixedPreset: QuickPanelPreset = {
  id: "mixed",
  label: "Mixed",
  width: 300,
  height: 400,
  customizationArea: { x: 0, y: 0, width: 300, height: 400, radius: 0 },
  panels: {
    brightness: {
      id: "brightness",
      label: "Brightness",
      fileName: "01-brightness.png",
      family: "control",
      rect: { x: 0, y: 0, width: 300, height: 60, radius: 30 },
    },
    "button-1": {
      id: "button-1",
      label: "Wi-Fi",
      fileName: "02-wi-fi.png",
      family: "button",
      rect: { x: 0, y: 80, width: 200, height: 70, radius: 35 },
      buttonIdentifier: {
        columnSpan: 3,
        iconName: "wifi",
        referenceCellSize: 70,
        rowSpan: 1,
      },
    },
    "button-2": {
      id: "button-2",
      label: "Data",
      fileName: "03-data.png",
      family: "button",
      rect: { x: 220, y: 80, width: 70, height: 210, radius: 35 },
      buttonIdentifier: {
        columnSpan: 1,
        iconName: "arrow-up-down",
        referenceCellSize: 70,
        rowSpan: 3,
      },
    },
  },
  visualOrder: ["brightness", "button-1", "button-2"],
  goodLockOrder: ["brightness", "button-1", "button-2"],
};

const baseProps: ButtonPositionSheetProps = {
  buttonIdentifierAppearance: {
    circle: { color: "#FFFFFF", opacity: 70 },
    icon: { color: "#7E5BA8", opacity: 70 },
    label: { color: "#FFFFFF", opacity: 70 },
  },
  buttonIdentifierContentMode: "both",
  buttonPanelOpacity: 0.78,
  image: { height: 1200, uri: "file:///working.jpg", width: 1600 },
  layout: {
    hasHorizontalButtons: true,
    hasVerticalButtons: false,
  },
  onCancel: jest.fn(),
  onConfirm: jest.fn(),
  open: true,
  placement: {
    buttonIdentifierArrangement: "together",
    horizontalIdentifierPadding: 35,
    horizontalIdentifierPosition: 50,
    verticalIdentifierPosition: 50,
  },
  preset: mixedPreset,
  previewUri: "file:///preview.jpg",
  transform: { scale: 1.25, x: -40, y: 18 },
};

async function slideTo(
  screen: ReturnType<typeof render> extends Promise<infer R> ? R : never,
  testID: string,
  percent: number,
) {
  const slider = screen.getByTestId(testID);
  await act(() => slider.props.onLayout({ nativeEvent: { layout: { width: 124 } } }));
  const x = percent + 12;
  await act(async () => {
    fireGestureHandler(getByGestureTestId(`${testID}-gesture`), [
      { state: State.BEGAN, x },
      { state: State.ACTIVE, x },
      { state: State.END, x },
    ]);
  });
}

describe("ButtonPositionSheet", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedPreviewProps = null;
  });

  it("supports B2-B7 Together/Apart switching while preserving Together offset separately and filtering preview to Buttons", async () => {
    const onConfirm = jest.fn();
    const screen = await render(
      <ButtonPositionSheet {...baseProps} onConfirm={onConfirm} />,
    );

    expect(screen.getByText("customize.positionScopeWideBoth")).toBeTruthy();
    expect(screen.getByTestId("position-arrangement-together")).toBeTruthy();
    expect(screen.getByTestId("position-arrangement-apart")).toBeTruthy();
    expect(screen.getByTestId("horizontal-identifier-position-slider")).toBeTruthy();
    expect(screen.queryByTestId("vertical-identifier-position-slider")).toBeNull();
    expect(capturedPreviewProps?.interactive).toBe(false);
    expect(capturedPreviewProps?.transform).toEqual(baseProps.transform);
    expect((capturedPreviewProps?.preset as QuickPanelPreset).visualOrder).toEqual([
      "button-1",
      "button-2",
    ]);

    // B2: Move Together to 12%
    await slideTo(screen, "horizontal-identifier-position-slider", 12);
    expect(screen.getByText("12%")).toBeTruthy();
    expect(capturedPreviewProps?.identifierPositions).toEqual({
      arrangement: "together",
      horizontal: 0.12,
      horizontalPadding: 0.35,
      vertical: 0.5,
    });

    // B3-B5: Switch to Apart -> Side padding 35% -> 0% -> 94%
    await fireEvent.press(screen.getByTestId("position-arrangement-apart"));
    expect(screen.queryByTestId("horizontal-identifier-position-slider")).toBeNull();
    expect(screen.getByTestId("horizontal-identifier-padding-slider")).toBeTruthy();
    expect(screen.getByText("35%")).toBeTruthy();
    await slideTo(screen, "horizontal-identifier-padding-slider", 0);
    expect(screen.getByText("0%")).toBeTruthy();
    await slideTo(screen, "horizontal-identifier-padding-slider", 94);
    expect(screen.getByText("94%")).toBeTruthy();
    expect(capturedPreviewProps?.identifierPositions).toEqual({
      arrangement: "apart",
      horizontal: 0.12,
      horizontalPadding: 0.94,
      vertical: 0.5,
    });

    // B7: Return to Together -> previous 12% offset is preserved!
    await fireEvent.press(screen.getByTestId("position-arrangement-together"));
    expect(screen.getByText("12%")).toBeTruthy();
    expect(onConfirm).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId("position-sheet-confirm"));
    expect(onConfirm).toHaveBeenCalledWith({
      buttonIdentifierArrangement: "together",
      horizontalIdentifierPadding: 94,
      horizontalIdentifierPosition: 12,
      verticalIdentifierPosition: 50,
    });
  });

  it("handles C1, C2, C3, C6 axis gating and G7 padding reset without disturbing Vertical or Together", async () => {
    const onConfirm = jest.fn();
    // C1 / G7: Wide + tall in Both + Apart
    const screen = await render(
      <ButtonPositionSheet
        {...baseProps}
        layout={{ hasHorizontalButtons: true, hasVerticalButtons: true }}
        onConfirm={onConfirm}
        placement={{
          buttonIdentifierArrangement: "apart",
          horizontalIdentifierPadding: 84,
          horizontalIdentifierPosition: 30,
          verticalIdentifierPosition: 25,
        }}
      />,
    );

    expect(screen.getByText("customize.positionScopeBothAxesBoth")).toBeTruthy();
    expect(screen.getByTestId("position-arrangement-apart")).toBeTruthy();
    expect(screen.getByTestId("horizontal-identifier-padding-slider")).toBeTruthy();
    expect(screen.getByTestId("vertical-identifier-position-slider")).toBeTruthy();
    expect(screen.getByText("84%")).toBeTruthy();
    expect(screen.getByText("25%")).toBeTruthy();

    // G7: Reset Side padding returns to 35% while keeping Vertical at 25% and Together at 30%.
    await fireEvent.press(screen.getByTestId("reset-side-padding"));
    expect(screen.getByText("35%")).toBeTruthy();
    expect(screen.getByText("25%")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("position-sheet-confirm"));
    expect(onConfirm).toHaveBeenCalledWith({
      buttonIdentifierArrangement: "apart",
      horizontalIdentifierPadding: 35,
      horizontalIdentifierPosition: 30,
      verticalIdentifierPosition: 25,
    });

    // C3: Icon-only on wide + tall omits Arrangement and keeps both sliders
    await screen.unmount();
    const iconScreen = await render(
      <ButtonPositionSheet
        {...baseProps}
        buttonIdentifierContentMode="icon"
        layout={{ hasHorizontalButtons: true, hasVerticalButtons: true }}
        placement={{
          ...baseProps.placement,
          buttonIdentifierArrangement: "apart",
          horizontalIdentifierPosition: 28,
          verticalIdentifierPosition: 65,
        }}
      />,
    );
    expect(iconScreen.getByText("customize.positionScopeBothAxesIcon")).toBeTruthy();
    expect(iconScreen.queryByTestId("position-arrangement-together")).toBeNull();
    expect(iconScreen.queryByTestId("horizontal-identifier-padding-slider")).toBeNull();
    expect(iconScreen.getByTestId("horizontal-identifier-position-slider")).toBeTruthy();
    expect(iconScreen.getByTestId("vertical-identifier-position-slider")).toBeTruthy();
    expect(iconScreen.getByText("28%")).toBeTruthy();
    expect(iconScreen.getByText("65%")).toBeTruthy();

    // C6: Tall-only omits Arrangement and Horizontal slider
    await iconScreen.unmount();
    const tallScreen = await render(
      <ButtonPositionSheet
        {...baseProps}
        layout={{ hasHorizontalButtons: false, hasVerticalButtons: true }}
        placement={{ ...baseProps.placement, verticalIdentifierPosition: 30 }}
      />,
    );
    expect(tallScreen.getByText("customize.positionScopeTallOnly")).toBeTruthy();
    expect(tallScreen.queryByTestId("position-arrangement-together")).toBeNull();
    expect(tallScreen.queryByTestId("horizontal-identifier-position-slider")).toBeNull();
    expect(tallScreen.getByTestId("vertical-identifier-position-slider")).toBeTruthy();
    expect(tallScreen.getByText("30%")).toBeTruthy();
  });

  it("discards draft edits on Cancel and scrim dismissal with equal-width 56dp footer actions", async () => {
    const onCancel = jest.fn();
    const onConfirm = jest.fn();
    const screen = await render(
      <ButtonPositionSheet {...baseProps} onCancel={onCancel} onConfirm={onConfirm} />,
    );

    const cancelButton = screen.getByTestId("position-sheet-cancel");
    const confirmButton = screen.getByTestId("position-sheet-confirm");
    expect(StyleSheet.flatten(cancelButton.parent?.props.style).flex).toBe(1);
    expect(StyleSheet.flatten(confirmButton.parent?.props.style).flex).toBe(1);
    expect(StyleSheet.flatten(cancelButton.props.style).minHeight).toBe(56);
    expect(StyleSheet.flatten(confirmButton.props.style).minHeight).toBe(56);

    await fireEvent.press(screen.getByTestId("position-arrangement-apart"));
    await fireEvent.press(screen.getByTestId("position-sheet-cancel"));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();

    // Scrim tap on a fresh presentation also discards draft edits.
    await screen.unmount();
    const scrimScreen = await render(
      <ButtonPositionSheet {...baseProps} onCancel={onCancel} onConfirm={onConfirm} />,
    );
    await fireEvent.press(
      scrimScreen.getByTestId("button-position-sheet-scrim", { includeHiddenElements: true }),
    );
    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("keeps the last dragged slider value on interruption and supports header-only drag dismissal", async () => {
    const onCancel = jest.fn();
    const onConfirm = jest.fn();
    const screen = await render(
      <ButtonPositionSheet {...baseProps} onCancel={onCancel} onConfirm={onConfirm} />,
    );

    const slider = screen.getByTestId("horizontal-identifier-position-slider");
    expect(screen.getByTestId("button-position-sheet-scroll").props.scrollEnabled).toBe(true);

    await act(() => slider.props.onLayout({ nativeEvent: { layout: { width: 124 } } }));
    await act(async () => {
      fireGestureHandler(
        getByGestureTestId("horizontal-identifier-position-slider-gesture"),
        [
          { state: State.BEGAN, x: 52 },
          { state: State.ACTIVE, x: 86 },
          { state: State.CANCELLED, x: 0 },
        ],
      );
    });
    expect(screen.getByTestId("button-position-sheet-scroll").props.scrollEnabled).toBe(true);
    // Interrupted drag keeps 74% instead of reverting to 50%.
    expect(screen.getByText("74%")).toBeTruthy();

    // Header drag past threshold dismisses without confirming.
    const sheet = screen.getByTestId("button-position-sheet");
    await act(() => sheet.props.onLayout({ nativeEvent: { layout: { height: 500 } } }));
    await act(async () => {
      fireGestureHandler(getByGestureTestId("button-position-sheet-drag-header-pan"), [
        { state: State.BEGAN, translationY: 0, velocityY: 0 },
        { state: State.ACTIVE, translationY: 100, velocityY: 0 },
        { state: State.END, translationY: 100, velocityY: 0 },
      ]);
    });
    expect(onCancel).not.toHaveBeenCalled();

    await act(async () => {
      fireGestureHandler(getByGestureTestId("button-position-sheet-drag-header-pan"), [
        { state: State.BEGAN, translationY: 0, velocityY: 0 },
        { state: State.ACTIVE, translationY: 200, velocityY: 0 },
        { state: State.END, translationY: 200, velocityY: 0 },
      ]);
    });
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it.each([
    ["dark", darkTheme],
    ["light", lightTheme],
  ] as const)("applies %s theme Arrangement card tokens cleanly", async (scheme, theme) => {
    const spy = jest.spyOn(Appearance, "getColorScheme").mockReturnValue(scheme);
    try {
      const screen = await render(
        <ButtonPositionSheet
          {...baseProps}
          placement={{ ...baseProps.placement, buttonIdentifierArrangement: "apart" }}
        />,
      );
      expect(
        StyleSheet.flatten(screen.getByTestId("position-arrangement-apart").props.style),
      ).toMatchObject({
        backgroundColor: theme.colors.surfaceActive,
        borderColor: theme.colors.highlight,
        borderWidth: 1.4,
      });
      expect(
        StyleSheet.flatten(screen.getByTestId("position-arrangement-together").props.style),
      ).toMatchObject({
        backgroundColor: theme.colors.surfaceElevated,
        borderColor: theme.colors.configurationBorder,
        borderWidth: 1.4,
      });
    } finally {
      spy.mockRestore();
    }
  });
});
