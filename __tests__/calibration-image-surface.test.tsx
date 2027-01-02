import { OuterCropCanvas } from "@/features/quick-panel/calibration/advanced/components/OuterCropCanvas";
import { ThemeProvider } from "@/theme";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet } from "react-native";

jest.mock("expo-image", () => {
  const React = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  return { Image: (props: object) => React.createElement(View, { ...props, testID: "screenshot" }) };
});

it("shares border-free screenshot coordinates with the scaled crop and ignores decorative touches", async () => {
  await render(
    <GestureHandlerRootView><ThemeProvider>
      <OuterCropCanvas
        busy={false}
        onBegin={jest.fn()}
        onCommit={jest.fn()}
        rect={{ x: 30, y: 60, width: 900, height: 1200, radius: 0 }}
        screenshot={{ height: 2340, width: 1080, uri: "file:///quick-panel.png" }}
      />
    </ThemeProvider></GestureHandlerRootView>,
  );
  await fireEvent(screen.getByTestId("outer-stage"), "layout", {
    nativeEvent: { layout: { width: 380, height: 800 } },
  });

  const image = screen.getByTestId("screenshot");
  expect(image.props.contentFit).toBe("fill");
  expect(image.props.style.flex).toBe(1);
  const surface = image.parent!;
  expect(StyleSheet.flatten(surface.props.style)).toEqual({ width: 360, height: 780 });
  const overlay = surface.children[1];
  if (typeof overlay === "string") throw new Error("Missing crop overlay");
  expect(overlay.props.pointerEvents).toBe("none");
  expect(StyleSheet.flatten(overlay.props.style)).toMatchObject({
    position: "absolute", left: 10, top: 20, width: 300, height: 400,
  });
  expect(StyleSheet.flatten(screen.getByTestId("outer-crop-frame").props.style)).toMatchObject({
    position: "absolute", inset: -2, borderWidth: 2,
  });
  expect(StyleSheet.flatten(screen.getByTestId("outer-crop-handle-0").props.style)).toMatchObject({
    position: "absolute", left: -8, top: -8, width: 14, height: 14, borderRadius: 7,
  });
  expect(StyleSheet.flatten(screen.getByTestId("outer-crop-handle-3").props.style)).toMatchObject({
    position: "absolute", right: -8, bottom: -8, width: 14, height: 14, borderRadius: 7,
  });
});
