import {
  ButtonCustomizeControls,
  getButtonIdentifierColorButtonStyle,
} from "@/features/quick-panel/customize/components/ButtonCustomizeControls";
import { act, fireEvent, render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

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

const baseProps = {
  buttonIdentifierBackgroundTheme: "dark" as const,
  buttonIdentifierColor: "#1A2B3C",
  buttonPanelOpacity: 78,
  hasHorizontalButtons: true,
  hasVerticalButtons: true,
  horizontalIdentifierPosition: 50,
  onButtonPanelOpacityChange: jest.fn(),
  onButtonPanelOpacityCommit: jest.fn(),
  onButtonIdentifierContentModeChange: jest.fn(),
  onHorizontalIdentifierPositionChange: jest.fn(),
  onHorizontalIdentifierPositionCommit: jest.fn(),
  onOpenButtonIdentifierAppearance: jest.fn(),
  onVerticalIdentifierPositionChange: jest.fn(),
  onVerticalIdentifierPositionCommit: jest.fn(),
  buttonIdentifierContentMode: "both" as const,
  verticalIdentifierPosition: 50,
};

describe("ButtonCustomizeControls", () => {
  beforeEach(() => jest.clearAllMocks());

  it("starts on Image and exposes the second tab without mixing the tools", async () => {
    const onTabChange = jest.fn();
    const screen = await render(<ButtonCustomizeControls {...baseProps} onTabChange={onTabChange} />);
    expect(screen.getByText("78%")).toBeTruthy();
    expect(screen.queryByTestId("button-identifier-content-row")).toBeNull();
    await fireEvent.press(screen.getByTestId("button-adjustment-identifier-tab"));
    expect(onTabChange).toHaveBeenCalledWith(true);
    await screen.rerender(<ButtonCustomizeControls {...baseProps} identifiers onTabChange={onTabChange} />);
    expect(screen.queryByTestId("button-panel-opacity-slider")).toBeNull();
    expect(screen.getByTestId("button-content-both").props.accessibilityState.selected).toBe(true);
    await fireEvent.press(screen.getByTestId("button-adjustment-image-tab"));
    expect(onTabChange).toHaveBeenLastCalledWith(false);
  });

  it("routes live intensity separately from completion and rolls back cancellation", async () => {
    const screen = await render(<ButtonCustomizeControls {...baseProps} />);
    const slider = screen.getByTestId("button-panel-opacity-slider");
    await act(() => slider.props.onLayout({ nativeEvent: { layout: { width: 124 } } }));
    const touch = (locationX: number) => ({ nativeEvent: { locationX } });
    await fireEvent(slider, "responderGrant", touch(0));
    expect(baseProps.onButtonPanelOpacityChange).toHaveBeenLastCalledWith(0);
    await fireEvent(slider, "responderMove", touch(44));
    expect(baseProps.onButtonPanelOpacityChange).toHaveBeenLastCalledWith(32);
    await fireEvent(slider, "responderTerminate");
    expect(baseProps.onButtonPanelOpacityChange).toHaveBeenLastCalledWith(78);
    expect(baseProps.onButtonPanelOpacityCommit).not.toHaveBeenCalled();
    await fireEvent(slider, "responderGrant", touch(76));
    await fireEvent(slider, "responderRelease", touch(124));
    expect(baseProps.onButtonPanelOpacityCommit).toHaveBeenCalledTimes(1);
    expect(baseProps.onButtonPanelOpacityCommit).toHaveBeenCalledWith(100);
    expect(baseProps.onVerticalIdentifierPositionCommit).not.toHaveBeenCalled();
  });

  it("keeps the swatch and legacy position tools available under Identifiers", async () => {
    const screen = await render(<ButtonCustomizeControls {...baseProps} identifiers />);
    const trigger = screen.getByTestId("button-identifier-color-trigger");
    expect(trigger.props.accessibilityLabel).toContain("#1A2B3C");
    expect(StyleSheet.flatten(trigger.props.style)).toMatchObject({ backgroundColor: "#1A2B3C" });
    await fireEvent.press(trigger);
    expect(baseProps.onOpenButtonIdentifierAppearance).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByTestId("button-content-icon"));
    expect(baseProps.onButtonIdentifierContentModeChange).toHaveBeenCalledWith("icon");
    await fireEvent.press(screen.getByTestId("button-adjustment-vertical-tab"));
    const vertical = screen.getByTestId("vertical-identifier-position-slider");
    await act(() => vertical.props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }));
    expect(baseProps.onVerticalIdentifierPositionCommit).toHaveBeenCalledWith(51);
    expect(getButtonIdentifierColorButtonStyle(false, false)).toEqual({ opacity: 1 });
    await screen.rerender(<ButtonCustomizeControls {...baseProps} identifiers buttonIdentifierContentMode="none" />);
    expect(screen.getByTestId("button-identifier-color-trigger").props.accessibilityState.disabled).toBe(true);
    expect(screen.queryByTestId("button-adjustment-vertical-tab")).toBeNull();
  });
});
