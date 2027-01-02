import { ActionButton } from "@/components/ui/ActionButton.android";
import { PairedActionFooter } from "@/components/ui/PairedActionFooter.android";
import { ThemeProvider } from "@/theme";
import { render, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

jest.mock("@expo/ui", () => {
  const React = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  return {
    Host: ({ children, style }: { children: React.ReactNode; style?: unknown }) =>
      React.createElement(View, { style, testID: "compose-host" }, children),
  };
});

jest.mock("@expo/ui/jetpack-compose", () => {
  const React = jest.requireActual("react");
  const { Text, View } = jest.requireActual("react-native");
  return {
    Button: View,
    OutlinedButton: View,
    Row: View,
    Shape: { RoundedCorner: jest.fn(() => ({})) },
    Text,
  };
});

jest.mock("@expo/ui/jetpack-compose/modifiers", () => ({
  defaultMinSize: jest.fn(),
  fillMaxWidth: jest.fn(),
  height: jest.fn(),
  testID: jest.fn(),
  weight: jest.fn(),
}));

describe("Android Compose action height reservation", () => {
  it("reserves compact and large minHeight synchronously on PairedActionFooter Host so footer height never collapses on mount", async () => {
    await render(
      <ThemeProvider>
        <PairedActionFooter
          primaryAction={{ label: "重設構圖", onPress: jest.fn() }}
          secondaryAction={{ label: "更換相片", onPress: jest.fn() }}
        />
      </ThemeProvider>,
    );

    expect(StyleSheet.flatten(screen.getByTestId("compose-host").props.style)).toMatchObject({
      minHeight: 48,
      width: "100%",
    });

    await render(
      <ThemeProvider>
        <PairedActionFooter
          primaryAction={{ label: "確認", onPress: jest.fn() }}
          secondaryAction={{ label: "取消", onPress: jest.fn() }}
          size="large"
        />
      </ThemeProvider>,
    );

    expect(StyleSheet.flatten(screen.getByTestId("compose-host").props.style)).toMatchObject({
      minHeight: 56,
      width: "100%",
    });
  });

  it("reserves expected minHeight synchronously on ActionButton Host", async () => {
    await render(
      <ThemeProvider>
        <ActionButton fullWidth label="匯出 PNG" onPress={jest.fn()} />
      </ThemeProvider>,
    );

    expect(StyleSheet.flatten(screen.getByTestId("compose-host").props.style)).toMatchObject({
      minHeight: 56,
      width: "100%",
    });
  });
});
