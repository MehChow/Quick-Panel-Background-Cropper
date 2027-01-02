import { ButtonAppearanceSheetFrame } from "@/features/quick-panel/customize/components/ButtonAppearanceSheetFrame";
import { act, fireEvent, render } from "@testing-library/react-native";
import { useState } from "react";
import { AccessibilityInfo, Pressable, Text } from "react-native";
import { withTiming } from "react-native-reanimated";
import ColorPicker, { useColorPickerContext } from "reanimated-color-picker";

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 40, bottom: 24, left: 0, right: 0 }),
}));

jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock("react-native-reanimated", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const mock = jest.requireActual("react-native-reanimated/mock");
  return {
    ...mock,
    useSharedValue: (initial: number) =>
      React.useState(() => {
        const box = {
          value: initial,
          get() {
            return box.value;
          },
          set(next: number) {
            box.value = next;
          },
        };
        return box;
      })[0],
    withTiming: jest.fn(mock.withTiming),
  };
});

interface DraftChannels {
  brightness: number;
  alpha: number;
}

function PickerProbe({ brightness, alpha }: DraftChannels) {
  const values = useColorPickerContext();
  return (
    <Pressable
      accessibilityValue={{
        text: JSON.stringify({
          hue: values.hueValue.value,
          saturation: values.saturationValue.value,
          brightness: values.brightnessValue.value,
          alpha: values.alphaValue.value,
        }),
      }}
      onPress={() => {
        values.hueValue.value = 185;
        values.saturationValue.value = 85;
        values.brightnessValue.value = brightness;
        values.alphaValue.value = alpha;
      }}
      testID="picker-state"
    />
  );
}

function Harness(channels: DraftChannels) {
  const [preview, setPreview] = useState(false);
  const [revision, setRevision] = useState(0);
  return (
    <ButtonAppearanceSheetFrame
      confirmDisabled={false}
      fullScreenContent={
        preview ? (
          <Pressable
            onPress={() => setPreview(false)}
            testID="close-preview"
          />
        ) : undefined
      }
      onCancel={() => undefined}
      onConfirm={() => undefined}
      onOpenFullPreview={() => setPreview(true)}
      onRequestClose={() => setPreview(false)}
      onRestoreDefaults={() => undefined}
      open
      scrollEnabled
    >
      <ColorPicker value="#ffffff">
        <PickerProbe {...channels} />
      </ColorPicker>
      <Pressable
        onPress={() => setRevision(revision + 1)}
        testID="refresh-probe"
      >
        <Text>{revision}</Text>
      </Pressable>
    </ButtonAppearanceSheetFrame>
  );
}

it.each([
  { brightness: 42, alpha: 0.36 },
  { brightness: 0, alpha: 0 },
])(
  "preserves the real picker's HSV and hue at zero brightness through Full preview round trips: %j",
  async (channels) => {
    const screen = await render(<Harness {...channels} />);
    await fireEvent.press(screen.getByTestId("picker-state"));
    await act(async () => await fireEvent.press(screen.getByTestId("refresh-probe")));
    const expected = JSON.stringify({ hue: 185, saturation: 85, ...channels });
    expect(screen.getByTestId("picker-state").props.accessibilityValue.text).toBe(
      expected,
    );
    for (let i = 0; i < 2; i += 1) {
      await fireEvent.press(screen.getByTestId("button-appearance-full-preview"));
      expect(screen.queryByTestId("picker-state")).toBeNull();
      await fireEvent.press(screen.getByTestId("close-preview"));
      expect(screen.getByTestId("picker-state").props.accessibilityValue.text).toBe(
        expected,
      );
    }
  },
);

it("defers the Appearance slide-up entrance animation until layout reports the sheet height", async () => {
  const reduceMotionSpy = jest
    .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
    .mockResolvedValue(false);
  const rafCallbacks: FrameRequestCallback[] = [];
  const rafSpy = jest
    .spyOn(globalThis, "requestAnimationFrame")
    .mockImplementation((callback: FrameRequestCallback) => {
      rafCallbacks.push(callback);
      return rafCallbacks.length;
    });
  const timingMock = jest.mocked(withTiming);
  timingMock.mockClear();

  try {
    const screen = await render(
      <ButtonAppearanceSheetFrame
        confirmDisabled={false}
        onCancel={() => undefined}
        onConfirm={() => undefined}
        onOpenFullPreview={() => undefined}
        onRequestClose={() => false}
        onRestoreDefaults={() => undefined}
        open
        scrollEnabled
      >
        <Text>Appearance body</Text>
      </ButtonAppearanceSheetFrame>,
    );

    // Even if animation frames tick before layout, entrance timing does not start.
    const preLayoutCallbacks = rafCallbacks.splice(0);
    await act(() => {
      preLayoutCallbacks.forEach((cb) => cb(16));
    });
    expect(timingMock).not.toHaveBeenCalled();

    const sheet = screen.getByTestId("button-appearance-sheet");
    await act(() => {
      sheet.props.onLayout({ nativeEvent: { layout: { height: 620 } } });
    });

    expect(timingMock).not.toHaveBeenCalled();
    expect(rafCallbacks.length).toBeGreaterThanOrEqual(1);

    const postLayoutCallbacks = rafCallbacks.splice(0);
    await act(() => {
      postLayoutCallbacks.forEach((cb) => cb(32));
    });

    expect(timingMock).toHaveBeenCalledWith(
      0,
      expect.objectContaining({ duration: 240 }),
    );
    expect(timingMock).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ duration: 200 }),
    );
  } finally {
    rafSpy.mockRestore();
    reduceMotionSpy.mockRestore();
  }
});
