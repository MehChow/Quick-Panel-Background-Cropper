import { ButtonAppearanceSheetFrame } from "@/features/quick-panel/customize/components/ButtonAppearanceSheetFrame";
import { act, fireEvent, render } from "@testing-library/react-native";
import { useState } from "react";
import { Pressable, Text } from "react-native";
import ColorPicker, { useColorPickerContext } from "reanimated-color-picker";

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 40, bottom: 24, left: 0, right: 0 }),
}));

jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock("react-native-reanimated", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  return {
    ...jest.requireActual("react-native-reanimated/mock"),
    useSharedValue: (value: number) => React.useState(() => ({ value }))[0],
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
