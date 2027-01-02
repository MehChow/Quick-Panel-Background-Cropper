import { ButtonCustomizeControls } from "@/features/quick-panel/customize/components/ButtonCustomizeControls";
import { getInlineIconLabelStyle } from "@/features/quick-panel/customize/components/inline-icon-label-alignment";
import type {
  ButtonCustomizeControlState,
  ButtonLayoutCapabilities,
} from "@/features/quick-panel/customize/hooks/useButtonCustomizeControls";
import type { ButtonIdentifierPlacementSettings } from "@/features/quick-panel/model/button-customize-settings";
import { darkTheme, lightTheme } from "@/theme";
import { act, fireEvent, render as rtlRender } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { Appearance, Dimensions, Platform, StyleSheet } from "react-native";
import { GestureHandlerRootView, State } from "react-native-gesture-handler";
import {
  fireGestureHandler,
  getByGestureTestId,
} from "react-native-gesture-handler/jest-utils";

const render = (ui: ReactElement) =>
  rtlRender(<GestureHandlerRootView>{ui}</GestureHandlerRootView>);

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, values?: { color?: string }) =>
      values?.color ? `${key} ${values.color}` : key,
  }),
}));
jest.mock("@react-native-vector-icons/lucide", () => {
  const React = jest.requireActual("react");
  const { Text } = jest.requireActual("react-native");
  return { Lucide: (props: Record<string, unknown>) => React.createElement(Text, props) };
});

const onButtonPanelOpacityChange = jest.fn();
const onButtonPanelOpacityCommit = jest.fn();
const onButtonIdentifierContentModeChange = jest.fn();
const onOpenButtonIdentifierAppearance = jest.fn();
const onOpenButtonIdentifierPosition = jest.fn();

const defaultLayout: ButtonLayoutCapabilities = {
  hasCornerButtons: false,
  hasHorizontalButtons: true,
  hasSingleButtons: false,
  hasVerticalButtons: false,
};

const defaultPlacement: ButtonIdentifierPlacementSettings = {
  buttonIdentifierArrangement: "together",
  horizontalIdentifierPadding: 35,
  horizontalIdentifierPosition: 50,
  verticalIdentifierPosition: 50,
};

function createButtonControls(
  overrides: Partial<Omit<ButtonCustomizeControlState, "layout" | "placement">> & {
    layout?: Partial<ButtonLayoutCapabilities>;
    placement?: Partial<ButtonIdentifierPlacementSettings>;
  } = {},
): ButtonCustomizeControlState {
  const placement = { ...defaultPlacement, ...overrides.placement };
  return {
    buttonIdentifierAppearance: {
      circle: { color: "#D5BDF7", opacity: 82 },
      icon: { color: "#7E5BA8", opacity: 100 },
      label: { color: "#FFDAA8", opacity: 95 },
    },
    buttonIdentifierContentMode: "both",
    buttonPanelOpacity: 60,
    identifierPositions: {
      arrangement: placement.buttonIdentifierArrangement,
      horizontal: placement.horizontalIdentifierPosition / 100,
      horizontalPadding: placement.horizontalIdentifierPadding / 100,
      vertical: placement.verticalIdentifierPosition / 100,
    },
    commitButtonPanelOpacity: onButtonPanelOpacityCommit,
    setButtonIdentifierAppearance: jest.fn(),
    setButtonIdentifierContentMode: onButtonIdentifierContentModeChange,
    setButtonIdentifierPlacement: jest.fn(),
    setButtonPanelOpacity: onButtonPanelOpacityChange,
    ...overrides,
    layout: { ...defaultLayout, ...overrides.layout },
    placement,
  };
}

const baseProps = {
  buttonControls: createButtonControls(),
  onOpenButtonIdentifierAppearance,
  onOpenButtonIdentifierPosition,
};

describe("ButtonCustomizeControls", () => {
  beforeEach(() => jest.clearAllMocks());

  it("starts on Image, syncs the Identifiers tab symbol and keeps tool slot bounds fixed across tabs and modes", async () => {
    const onTabChange = jest.fn();
    const screen = await render(<ButtonCustomizeControls {...baseProps} onTabChange={onTabChange} />);

    expect(screen.getByText("60%")).toBeTruthy();
    expect(screen.queryByTestId("button-identifier-content-row")).toBeNull();
    expect(
      screen.getByTestId("button-adjustment-identifier-symbol-both", {
        includeHiddenElements: true,
      }),
    ).toBeTruthy();
    expect(screen.getByTestId("button-adjustment-identifier-tab").props.accessibilityValue).toEqual({
      text: "customize.buttonIdentifierContentBoth",
    });

    const imageToolHeight = StyleSheet.flatten(
      screen.getByTestId("button-customize-tool-slot").props.style,
    ).height as number;
    expect(
      StyleSheet.flatten(screen.getByTestId("button-customize-tool-panel").props.style),
    ).toMatchObject({
      justifyContent: "center",
      paddingTop: 24,
    });

    await fireEvent.press(screen.getByTestId("button-adjustment-identifier-tab"));
    expect(onTabChange).toHaveBeenCalledWith(true);

    for (const mode of ["both", "icon", "none"] as const) {
      await screen.rerender(
        <GestureHandlerRootView>
          <ButtonCustomizeControls
            {...baseProps}
            buttonControls={createButtonControls({ buttonIdentifierContentMode: mode })}
            identifiers
            onTabChange={onTabChange}
          />
        </GestureHandlerRootView>,
      );
      expect(
        screen.getByTestId(`button-adjustment-identifier-symbol-${mode}`, {
          includeHiddenElements: true,
        }),
      ).toBeTruthy();
      // Identifiers slot absorbs the 48 dp secondary row + 10 dp gap from Image tab footer.
      const identifiersHeight = StyleSheet.flatten(
        screen.getByTestId("button-customize-tool-slot").props.style,
      ).height as number;
      expect(identifiersHeight).toBe(imageToolHeight + 58);
      expect(
        StyleSheet.flatten(screen.getByTestId("button-customize-tool-panel").props.style).paddingTop,
      ).toBeUndefined();
    }

    await fireEvent.press(screen.getByTestId("button-adjustment-image-tab"));
    expect(onTabChange).toHaveBeenLastCalledWith(false);
  });

  it("does not echo a controlled intensity update back to the owner", async () => {
    const screen = await render(<ButtonCustomizeControls {...baseProps} />);
    await screen.rerender(
      <GestureHandlerRootView>
        <ButtonCustomizeControls
          {...baseProps}
          buttonControls={createButtonControls({ buttonPanelOpacity: 32 })}
        />
      </GestureHandlerRootView>,
    );
    expect(screen.getByText("32%")).toBeTruthy();
    expect(onButtonPanelOpacityChange).not.toHaveBeenCalled();
    expect(onButtonPanelOpacityCommit).not.toHaveBeenCalled();
  });

  it("routes live intensity separately from completion and keeps + commits the last value on interruption", async () => {
    const screen = await render(<ButtonCustomizeControls {...baseProps} />);
    const slider = screen.getByTestId("button-panel-opacity-slider");
    await act(() => slider.props.onLayout({ nativeEvent: { layout: { width: 124 } } }));
    const gesture = getByGestureTestId("button-panel-opacity-slider-gesture");
    await act(async () => {
      fireGestureHandler(gesture, [
        { state: State.BEGAN, x: 0 },
        { state: State.ACTIVE, x: 44 },
        { state: State.CANCELLED, x: 0 },
      ]);
    });
    expect(onButtonPanelOpacityChange).toHaveBeenCalledWith(0);
    expect(onButtonPanelOpacityChange).toHaveBeenLastCalledWith(32);
    expect(onButtonPanelOpacityCommit).toHaveBeenCalledTimes(1);
    expect(onButtonPanelOpacityCommit).toHaveBeenLastCalledWith(32);

    onButtonPanelOpacityCommit.mockClear();
    await act(async () => {
      fireGestureHandler(gesture, [
        { state: State.BEGAN, x: 76 },
        { state: State.ACTIVE, x: 124 },
        { state: State.END, x: 124 },
      ]);
    });
    expect(onButtonPanelOpacityCommit).toHaveBeenCalledTimes(1);
    expect(onButtonPanelOpacityCommit).toHaveBeenCalledWith(100);
  });

  it.each([
    ["dark", darkTheme],
    ["light", lightTheme],
  ] as const)("applies detached mode cards and Studio Dock tokens in %s mode", async (scheme, theme) => {
    const schemeSpy = jest.spyOn(Appearance, "getColorScheme").mockReturnValue(scheme);
    try {
      const screen = await render(
        <ButtonCustomizeControls
          {...baseProps}
          buttonControls={createButtonControls({ buttonIdentifierContentMode: "icon" })}
          identifiers
        />,
      );

      const contentRowStyle = StyleSheet.flatten(
        screen.getByTestId("button-identifier-content-row").props.style,
      );
      expect(contentRowStyle).toMatchObject({
        flexDirection: "row",
        gap: 8,
        height: 48,
      });
      const expectedActiveBorder = `${theme.colors.highlight}${theme.isDark ? "88" : "80"}`;
      const iconOptionStyle = StyleSheet.flatten(
        screen.getByTestId("button-content-icon").props.style,
      );
      expect(iconOptionStyle).toMatchObject({
        backgroundColor: theme.colors.surfaceActive,
        borderColor: expectedActiveBorder,
        borderRadius: theme.radii.action,
        borderWidth: 1.25,
        flexDirection: "row",
        height: 48,
      });
      expect(
        StyleSheet.flatten(screen.getByTestId("button-content-both").props.style),
      ).toMatchObject({
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.border,
        borderRadius: theme.radii.action,
        borderWidth: 1,
        flexDirection: "row",
        height: 48,
      });
      expect(screen.queryByTestId("button-content-divider-1")).toBeNull();
      expect(screen.queryByTestId("button-content-divider-2")).toBeNull();

      const dockStyle = StyleSheet.flatten(
        screen.getByTestId("identifier-config-dock").props.style,
      );
      expect(dockStyle).toMatchObject({
        backgroundColor: theme.colors.surfaceElevated,
        borderColor: theme.colors.border,
        borderRadius: 18,
        borderWidth: 1,
        flexDirection: "row",
        height: 70,
        overflow: "hidden",
      });
      expect(
        StyleSheet.flatten(screen.getByTestId("identifier-config-dock-divider").props.style),
      ).toMatchObject({
        backgroundColor: theme.colors.border,
        height: 40,
        width: 1,
      });
    } finally {
      schemeSpy.mockRestore();
    }
  });

  it("shows Position summaries and 3 vs 2 Appearance swatches across horizontal, vertical and mixed layouts", async () => {
    const screen = await render(<ButtonCustomizeControls {...baseProps} identifiers />);

    expect(screen.getByText("customize.positionSummaryTogether")).toBeTruthy();
    expect(screen.getByTestId("appearance-swatch-circle")).toBeTruthy();
    expect(screen.getByTestId("appearance-swatch-icon")).toBeTruthy();
    expect(screen.getByTestId("appearance-swatch-label")).toBeTruthy();
    expect(
      StyleSheet.flatten(screen.getByTestId("appearance-swatch-icon").props.style),
    ).toMatchObject({ backgroundColor: "#7E5BA8" });

    await fireEvent.press(screen.getByTestId("button-identifier-position-trigger"));
    expect(onOpenButtonIdentifierPosition).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByTestId("button-identifier-color-trigger"));
    expect(onOpenButtonIdentifierAppearance).toHaveBeenCalledTimes(1);

    await screen.rerender(
      <ButtonCustomizeControls
        {...baseProps}
        buttonControls={createButtonControls({
          layout: { hasHorizontalButtons: true, hasVerticalButtons: true },
          placement: { buttonIdentifierArrangement: "apart" },
        })}
        identifiers
      />,
    );
    expect(screen.getByText("customize.positionSummaryApart")).toBeTruthy();

    await screen.rerender(
      <ButtonCustomizeControls
        {...baseProps}
        buttonControls={createButtonControls({
          layout: { hasHorizontalButtons: true, hasVerticalButtons: true },
          placement: { buttonIdentifierArrangement: "together" },
        })}
        identifiers
      />,
    );
    expect(screen.getByText("customize.positionSummaryTogether")).toBeTruthy();

    await screen.rerender(
      <ButtonCustomizeControls
        {...baseProps}
        buttonControls={createButtonControls({ buttonIdentifierContentMode: "icon" })}
        identifiers
      />,
    );
    expect(screen.getByText("customize.positionSummaryHorizontal")).toBeTruthy();
    expect(screen.getByTestId("appearance-swatch-circle")).toBeTruthy();
    expect(screen.getByTestId("appearance-swatch-icon")).toBeTruthy();
    expect(screen.queryByTestId("appearance-swatch-label")).toBeNull();

    await screen.rerender(
      <ButtonCustomizeControls
        {...baseProps}
        buttonControls={createButtonControls({
          buttonIdentifierContentMode: "icon",
          layout: { hasHorizontalButtons: true, hasVerticalButtons: true },
        })}
        identifiers
      />,
    );
    expect(screen.getByText("customize.positionSummaryBothAxes")).toBeTruthy();

    await screen.rerender(
      <ButtonCustomizeControls
        {...baseProps}
        buttonControls={createButtonControls({
          buttonIdentifierContentMode: "icon",
          layout: { hasHorizontalButtons: false, hasVerticalButtons: true },
        })}
        identifiers
      />,
    );
    expect(screen.getByText("customize.positionSummaryVertical")).toBeTruthy();
  });

  it("omits Position on 1x1 single-cell (C5) and multi-row corner (C7) layouts and hides both rows in None (C4)", async () => {
    const screen = await render(
      <ButtonCustomizeControls
        {...baseProps}
        buttonControls={createButtonControls({
          buttonIdentifierContentMode: "icon",
          layout: {
            hasCornerButtons: false,
            hasHorizontalButtons: false,
            hasSingleButtons: true,
            hasVerticalButtons: false,
          },
        })}
        identifiers
      />,
    );

    expect(screen.queryByTestId("button-identifier-position-trigger")).toBeNull();
    expect(screen.getByTestId("identifier-fixed-placement-note").props.children).toBe(
      "customize.fixedSingleCellPlacementNote",
    );
    expect(screen.getByTestId("button-identifier-color-trigger")).toBeTruthy();

    await screen.rerender(
      <ButtonCustomizeControls
        {...baseProps}
        buttonControls={createButtonControls({
          buttonIdentifierContentMode: "both",
          layout: {
            hasCornerButtons: true,
            hasHorizontalButtons: false,
            hasSingleButtons: false,
            hasVerticalButtons: false,
          },
        })}
        identifiers
      />,
    );
    expect(screen.queryByTestId("button-identifier-position-trigger")).toBeNull();
    expect(screen.getByTestId("identifier-fixed-placement-note").props.children).toBe(
      "customize.fixedCornerPlacementNote",
    );
    expect(screen.getByTestId("button-identifier-color-trigger")).toBeTruthy();
    expect(screen.getByTestId("appearance-swatch-label")).toBeTruthy();

    await screen.rerender(
      <ButtonCustomizeControls
        {...baseProps}
        buttonControls={createButtonControls({
          buttonIdentifierContentMode: "none",
          layout: { hasHorizontalButtons: true, hasVerticalButtons: true },
        })}
        identifiers
      />,
    );
    expect(screen.queryByTestId("button-identifier-position-trigger")).toBeNull();
    expect(screen.queryByTestId("button-identifier-color-trigger")).toBeNull();
    expect(screen.getByTestId("identifier-none-note").props.children).toBe(
      "customize.buttonsPhotoOnlyNote",
    );
  });

  it("uses a fixed non-scrollable Studio Dock across 320/390/600 dp widths with horizontal mode cards", async () => {
    const dimSpy = jest.spyOn(Dimensions, "get").mockReturnValue({
      fontScale: 1,
      height: 844,
      scale: 3,
      width: 390,
    });
    try {
      const screen = await render(<ButtonCustomizeControls {...baseProps} identifiers />);

      expect(
        StyleSheet.flatten(screen.getByTestId("button-customize-tool-slot").props.style).height,
      ).toBe(172);
      expect(screen.queryByTestId("identifiers-tab-scroll")).toBeNull();
      expect(screen.getByTestId("identifiers-tab-content")).toBeTruthy();

      const dock = screen.getByTestId("identifier-config-dock");
      expect(StyleSheet.flatten(dock.props.style)).toMatchObject({
        flexDirection: "row",
        height: 70,
      });

      const positionTileStyle = StyleSheet.flatten(
        screen.getByTestId("button-identifier-position-trigger").props.style,
      );
      const appearanceTileStyle = StyleSheet.flatten(
        screen.getByTestId("button-identifier-color-trigger").props.style,
      );
      expect(positionTileStyle).toMatchObject({
        flex: 1,
        height: "100%",
        paddingHorizontal: 14,
      });
      expect(appearanceTileStyle).toMatchObject({
        flex: 1,
        height: "100%",
        paddingHorizontal: 14,
      });
    } finally {
      dimSpy.mockRestore();
    }

    for (const [width, height, expectedPad, expectedSlot] of [
      [320, 680, 10, 162],
      [600, 900, 14, 172],
    ] as const) {
      const spy = jest.spyOn(Dimensions, "get").mockReturnValue({
        fontScale: 1,
        height,
        scale: 2,
        width,
      });
      try {
        const imageScreen = await render(<ButtonCustomizeControls {...baseProps} />);
        expect(
          StyleSheet.flatten(imageScreen.getByTestId("button-customize-tool-slot").props.style)
            .height,
        ).toBe(expectedSlot - 58);
        expect(
          StyleSheet.flatten(imageScreen.getByTestId("button-customize-tool-panel").props.style),
        ).toMatchObject({ justifyContent: "center", paddingTop: 24 });
        await imageScreen.unmount();

        const screen = await render(<ButtonCustomizeControls {...baseProps} identifiers />);
        expect(
          StyleSheet.flatten(screen.getByTestId("button-customize-tool-slot").props.style).height,
        ).toBe(expectedSlot);
        expect(
          StyleSheet.flatten(screen.getByTestId("button-content-both").props.style),
        ).toMatchObject({ flexDirection: "row", height: 48 });
        expect(
          StyleSheet.flatten(screen.getByTestId("button-identifier-position-trigger").props.style),
        ).toMatchObject({ paddingHorizontal: expectedPad });
        await screen.unmount();
      } finally {
        spy.mockRestore();
      }
    }
  });

  it("renders full-width Appearance above the fixed-placement note on C5 and C7", async () => {
    const screen = await render(
      <ButtonCustomizeControls
        {...baseProps}
        buttonControls={createButtonControls({
          buttonIdentifierContentMode: "icon",
          layout: {
            hasCornerButtons: false,
            hasHorizontalButtons: false,
            hasSingleButtons: true,
            hasVerticalButtons: false,
          },
        })}
        identifiers
      />,
    );

    expect(screen.queryByTestId("identifier-config-dock")).toBeNull();
    const appearance = screen.getByTestId("button-identifier-color-trigger");
    const note = screen.getByTestId("identifier-fixed-placement-note");
    expect(StyleSheet.flatten(appearance.props.style)).toMatchObject({
      flexDirection: "row",
      height: 48,
    });
    const siblings = appearance.parent?.children ?? [];
    expect(siblings.indexOf(appearance)).toBeLessThan(siblings.indexOf(note));
  });

  it("applies the optical vertical alignment offset only to CJK labels on Android", () => {
    const originalOs = Platform.OS;
    try {
      Object.defineProperty(Platform, "OS", { configurable: true, value: "android" });
      expect(getInlineIconLabelStyle("位置")).toEqual({
        transform: [{ translateY: -1.25 }],
      });
      expect(getInlineIconLabelStyle("外觀")).toEqual({
        transform: [{ translateY: -1.25 }],
      });
      expect(getInlineIconLabelStyle("Position")).toBeUndefined();
      expect(getInlineIconLabelStyle("Posición")).toBeUndefined();

      Object.defineProperty(Platform, "OS", { configurable: true, value: "ios" });
      expect(getInlineIconLabelStyle("位置")).toBeUndefined();
    } finally {
      Object.defineProperty(Platform, "OS", { configurable: true, value: originalOs });
    }
  });
});
