import { AppBottomSheet } from "@/components/ui/AppBottomSheet.android";
import type { ModalBottomSheetProps } from "@expo/ui/jetpack-compose";
import { fireEvent, render, screen } from "@testing-library/react-native";

const mockHide = jest.fn<Promise<void>, []>();

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ bottom: 24 }),
}));
jest.mock("@expo/ui", () => ({ Host: require("react-native").View }));
jest.mock("@expo/ui/jetpack-compose/modifiers", () => ({
  fillMaxWidth: jest.fn(),
  imePadding: jest.fn(),
}));
jest.mock("@expo/ui/jetpack-compose", () => {
  const React = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  function ModalBottomSheet({ children, onDismissRequest, ref }: ModalBottomSheetProps) {
    React.useImperativeHandle(ref, () => ({ hide: mockHide }), []);
    return <View testID="native-sheet" onDismissRequest={onDismissRequest}>{children}</View>;
  }
  ModalBottomSheet.DragHandle = View;
  return { Column: View, ModalBottomSheet, RNHostView: View };
});

beforeEach(() => {
  mockHide.mockReset();
});

function holdAnimation() {
  let finish!: () => void;
  const hidden = new Promise<void>((resolve) => { finish = resolve; });
  mockHide.mockReturnValue(hidden);
  return () => {
    finish();
    return hidden;
  };
}

it.each(["Got it", "Add", "Confirm", "Cancel"])("waits for native hide before %s", async (label) => {
  const finish = holdAnimation();
  const primary = jest.fn();
  const cancel = jest.fn();
  const paired = label === "Confirm" || label === "Cancel";
  await render(
    <AppBottomSheet
      visible
      title="Sheet"
      primaryAction={{ label: paired ? "Confirm" : label, onPress: primary }}
      secondaryAction={paired ? { label: "Cancel", onPress: cancel } : undefined}
      onDismiss={cancel}
    />,
  );

  await fireEvent.press(screen.getByText(label));
  await fireEvent.press(screen.getByText(paired ? "Cancel" : label));
  await fireEvent(screen.getByTestId("native-sheet"), "dismissRequest");
  expect(mockHide).toHaveBeenCalledTimes(1);
  expect(primary).not.toHaveBeenCalled();
  expect(cancel).not.toHaveBeenCalled();
  await finish();
  expect(primary).toHaveBeenCalledTimes(label === "Cancel" ? 0 : 1);
  expect(cancel).toHaveBeenCalledTimes(label === "Cancel" ? 1 : 0);
});

it("still closes once if Android rejects the hide request", async () => {
  mockHide.mockRejectedValueOnce(new Error("Interrupted"));
  const close = jest.fn();
  await render(
    <AppBottomSheet
      visible
      title="Help"
      primaryAction={{ label: "Got it", onPress: close }}
      onDismiss={close}
    />,
  );
  await fireEvent.press(screen.getByText("Got it"));
  expect(close).toHaveBeenCalledTimes(1);
  await fireEvent(screen.getByTestId("native-sheet"), "dismissRequest");
  expect(close).toHaveBeenCalledTimes(1);
});

it("does not animate native dismissals twice or apply an old action to a reopened sheet", async () => {
  const finish = holdAnimation();
  const confirm = jest.fn();
  const cancel = jest.fn();
  const sheet = (visible: boolean) => (
    <AppBottomSheet
      visible={visible}
      title="Position"
      primaryAction={{ label: "Confirm", onPress: confirm }}
      onDismiss={cancel}
    />
  );
  const { rerender } = await render(sheet(true));
  await fireEvent.press(screen.getByText("Confirm"));
  await rerender(sheet(false));
  await rerender(sheet(true));
  await finish();
  expect(confirm).not.toHaveBeenCalled();
  await fireEvent(screen.getByTestId("native-sheet"), "dismissRequest");
  expect(cancel).toHaveBeenCalledTimes(1);
  expect(mockHide).toHaveBeenCalledTimes(1);
});
