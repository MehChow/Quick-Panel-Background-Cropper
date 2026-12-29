import React from "react";
import { GestureHandlerRootView, State } from "react-native-gesture-handler";
import { fireGestureHandler, getByGestureTestId } from "react-native-gesture-handler/jest-utils";
import { ThemeProvider } from "@/theme";
import { AdvancedSnapSensitivityControl } from "@/features/quick-panel/calibration/advanced/components/AdvancedSnapSensitivityControl";
import { act, fireEvent, render, screen } from "@testing-library/react-native";

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

async function renderControl(
  value: "low" | "balanced" | "strong" = "balanced",
  onValueChange = jest.fn(),
) {
  return await render(
    <GestureHandlerRootView>
      <ThemeProvider>
        <AdvancedSnapSensitivityControl
          onValueChange={onValueChange}
          value={value}
        />
      </ThemeProvider>
    </GestureHandlerRootView>,
  );
}

describe("AdvancedSnapSensitivityControl", () => {
  it("renders the three named stops with Balanced selected", async () => {
    await renderControl("balanced");

    expect(screen.getByText("advancedCalibration.snapStrengthTitle")).toBeTruthy();
    expect(screen.getByText("advancedCalibration.snapStrengthLow")).toBeTruthy();
    expect(screen.getByText("advancedCalibration.snapStrengthBalanced")).toBeTruthy();
    expect(screen.getByText("advancedCalibration.snapStrengthStrong")).toBeTruthy();
    expect(screen.getByTestId("advanced-snap-sensitivity-slider").props.accessibilityValue).toMatchObject({
      max: 2,
      min: 0,
      now: 1,
    });
    expect(screen.getByTestId("advanced-snap-sensitivity-thumb")).toBeTruthy();
    expect(screen.getByTestId("advanced-snap-sensitivity-stop-low")).toBeTruthy();
    expect(screen.getByTestId("advanced-snap-sensitivity-stop-balanced")).toBeTruthy();
    expect(screen.getByTestId("advanced-snap-sensitivity-stop-strong")).toBeTruthy();
  });

  it("keeps stops overlay positioned over the track", async () => {
    await renderControl("balanced");

    const stops = screen.getByTestId("advanced-snap-sensitivity-stops");
    expect(stops.props.style).toMatchObject({
      left: 0,
      position: "absolute",
      right: 0,
    });
    expect(screen.getByTestId("advanced-snap-sensitivity-track")).toBeTruthy();
  });

  it.each([
    ["low", ["advanced-snap-sensitivity-stop-low"], [
      "advanced-snap-sensitivity-stop-balanced",
      "advanced-snap-sensitivity-stop-strong",
    ]],
    ["balanced", [
      "advanced-snap-sensitivity-stop-low",
      "advanced-snap-sensitivity-stop-balanced",
    ], ["advanced-snap-sensitivity-stop-strong"]],
    ["strong", [
      "advanced-snap-sensitivity-stop-low",
      "advanced-snap-sensitivity-stop-balanced",
      "advanced-snap-sensitivity-stop-strong",
    ], []],
  ] as const)("shows only future stop dots when %s is selected", async (value, hiddenStops, visibleStops) => {
    await renderControl(value);

    hiddenStops.forEach((testID) => {
      expect(screen.getByTestId(testID).props.style).toMatchObject({ opacity: 0 });
    });
    visibleStops.forEach((testID) => {
      expect(screen.getByTestId(testID).props.style).toMatchObject({ opacity: 1 });
    });
  });

  it("supports pressing each stop label and adjustable accessibility actions", async () => {
    const onValueChange = jest.fn();
    await renderControl("balanced", onValueChange);

    await fireEvent.press(screen.getByTestId("advanced-snap-sensitivity-label-low"));
    await fireEvent.press(screen.getByTestId("advanced-snap-sensitivity-label-strong"));
    await fireEvent(
      screen.getByTestId("advanced-snap-sensitivity-slider"),
      "accessibilityAction",
      { nativeEvent: { actionName: "increment" } },
    );
    await fireEvent(
      screen.getByTestId("advanced-snap-sensitivity-slider"),
      "accessibilityAction",
      { nativeEvent: { actionName: "decrement" } },
    );

    expect(onValueChange).toHaveBeenNthCalledWith(1, "low");
    expect(onValueChange).toHaveBeenNthCalledWith(2, "strong");
    expect(onValueChange).toHaveBeenNthCalledWith(3, "strong");
    expect(onValueChange).toHaveBeenNthCalledWith(4, "low");
  });

  it("maps pan begin and drag updates across stops and ignores touches before layout", async () => {
    const onValueChange = jest.fn();
    await renderControl("balanced", onValueChange);

    await act(async () => {
      fireGestureHandler(getByGestureTestId("advanced-snap-sensitivity-pan"), [
        { state: State.BEGAN, x: 0 },
        { state: State.ACTIVE, x: 200 },
        { state: State.END, x: 200 },
      ]);
    });
    expect(onValueChange).not.toHaveBeenCalled();

    await fireEvent(screen.getByTestId("advanced-snap-sensitivity-slider"), "layout", {
      nativeEvent: { layout: { width: 200 } },
    });

    await act(async () => {
      fireGestureHandler(getByGestureTestId("advanced-snap-sensitivity-pan"), [
        { state: State.BEGAN, x: 0 },
        { state: State.ACTIVE, x: 10 },
        { state: State.ACTIVE, x: 200 },
        { state: State.ACTIVE, x: 100 },
        { state: State.END, x: 100 },
      ]);
    });

    expect(onValueChange.mock.calls).toEqual([["low"], ["strong"], ["balanced"]]);
  });
});
