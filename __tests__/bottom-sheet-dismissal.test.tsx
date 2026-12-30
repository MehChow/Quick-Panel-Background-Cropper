import { AppBottomSheet } from "@/components/ui/AppBottomSheet.android";
import {
  BottomSheetScrollLockContext,
  useBottomSheetScrollLock,
} from "@/components/ui/BottomSheetScrollLockContext";
import { PercentageSlider } from "@/components/ui/PercentageSlider";
import {
  clampSheetDragOffset,
  computeSheetCloseDuration,
  computeSheetScrimOpacity,
  resolveSheetDismissDistance,
  shouldDismissSheetDrag,
} from "@/components/ui/bottom-sheet-drag";
import { ThemeProvider } from "@/theme";
import type { ModalBottomSheetProps } from "@expo/ui/jetpack-compose";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { AccessibilityInfo, Appearance, Dimensions, Pressable, Text } from "react-native";
import { GestureHandlerRootView, State } from "react-native-gesture-handler";
import {
  fireGestureHandler,
  getByGestureTestId,
} from "react-native-gesture-handler/jest-utils";
import { withTiming } from "react-native-reanimated";

const mockHide = jest.fn<Promise<void>, []>();

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 34, bottom: 24, left: 0, right: 0 }),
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
jest.mock("react-native-reanimated", () => {
  const mock = jest.requireActual("react-native-reanimated/mock");
  return { ...mock, withTiming: jest.fn(mock.withTiming) };
});

const originalWindow = Dimensions.get("window");

beforeEach(() => {
  jest.clearAllMocks();
  mockHide.mockReset();
  const reanimatedMock = jest.requireActual("react-native-reanimated/mock");
  jest.mocked(withTiming).mockImplementation(reanimatedMock.withTiming);
  jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(false);
});

afterEach(() => {
  jest.restoreAllMocks();
  Dimensions.set({ window: originalWindow });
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

describe("bottom sheet header drag math", () => {
  it("clamps upward drags at zero and applies firm distance and flick thresholds", () => {
    expect(clampSheetDragOffset(-80)).toBe(0);
    expect(clampSheetDragOffset(0)).toBe(0);
    expect(clampSheetDragOffset(42)).toBe(42);

    expect(resolveSheetDismissDistance(500)).toBe(175);
    expect(resolveSheetDismissDistance(300)).toBe(120);
    expect(resolveSheetDismissDistance(0)).toBe(120);

    // Distance threshold on 500 dp sheet is 175 dp.
    expect(shouldDismissSheetDrag(174, 0, 500)).toBe(false);
    expect(shouldDismissSheetDrag(175, 0, 500)).toBe(true);
    // Fast flick requires > 1000 dp/s AND >= 40 dp travel.
    expect(shouldDismissSheetDrag(39, 1500, 500)).toBe(false);
    expect(shouldDismissSheetDrag(40, 1000, 500)).toBe(false);
    expect(shouldDismissSheetDrag(40, 1001, 500)).toBe(true);
    expect(shouldDismissSheetDrag(-50, 2000, 500)).toBe(false);

    expect(computeSheetScrimOpacity(0, 400)).toBe(1);
    expect(computeSheetScrimOpacity(200, 400)).toBe(0.5);
    expect(computeSheetScrimOpacity(500, 400)).toBe(0);
    expect(computeSheetScrimOpacity(-40, 400)).toBe(1);

    expect(computeSheetCloseDuration(0, 400)).toBe(220);
    expect(computeSheetCloseDuration(200, 400)).toBe(110);
    expect(computeSheetCloseDuration(390, 400)).toBe(90);
  });
});

describe("header-only draggable bottom sheet", () => {
  async function dragHeader(
    testID: string,
    translationY: number,
    velocityY = 0,
    state: State = State.END,
  ) {
    await act(async () => {
      fireGestureHandler(getByGestureTestId(`${testID}-drag-header-pan`), [
        { state: State.BEGAN, translationY: 0, velocityY: 0 },
        { state: State.ACTIVE, translationY, velocityY },
        { state, translationY, velocityY },
      ]);
    });
  }

  it("renders the custom header-draggable sheet instead of Compose ModalBottomSheet and enforces thresholds", async () => {
    const onDismiss = jest.fn();
    await render(
      <ThemeProvider>
        <AppBottomSheet
          body="Subtitle"
          dragDismissZone="header"
          onDismiss={onDismiss}
          primaryAction={{ label: "Confirm", onPress: jest.fn() }}
          secondaryAction={{ label: "Cancel", onPress: onDismiss }}
          testID="interactive-sheet"
          title="Interactive"
          visible
        >
          <Text>Protected body</Text>
        </AppBottomSheet>
      </ThemeProvider>,
    );

    expect(screen.queryByTestId("native-sheet")).toBeNull();
    expect(screen.getByTestId("interactive-sheet-drag-header")).toBeTruthy();

    const sheet = screen.getByTestId("interactive-sheet");
    await act(() => {
      sheet.props.onLayout({ nativeEvent: { layout: { height: 500 } } });
    });

    // Upward drag, short drag, too-short flick, and cancelled drag stay open.
    await dragHeader("interactive-sheet", -80, 0);
    await dragHeader("interactive-sheet", 120, 0);
    await dragHeader("interactive-sheet", 30, 1400);
    await dragHeader("interactive-sheet", 250, 0, State.CANCELLED);
    expect(onDismiss).not.toHaveBeenCalled();

    // Drag past 35% (175 dp) dismisses once.
    await dragHeader("interactive-sheet", 180, 0);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    // Repeated drag after closing started does not fire again.
    await dragHeader("interactive-sheet", 220, 1200);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("dismisses on a fast downward flick with at least 40 dp travel", async () => {
    const onDismiss = jest.fn();
    await render(
      <ThemeProvider>
        <AppBottomSheet
          dragDismissZone="header"
          onDismiss={onDismiss}
          testID="flick-sheet"
          title="Flick"
          visible
        />
      </ThemeProvider>,
    );

    const sheet = screen.getByTestId("flick-sheet");
    await act(() => {
      sheet.props.onLayout({ nativeEvent: { layout: { height: 500 } } });
    });

    await dragHeader("flick-sheet", 48, 1200);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("waits for slide-out animation before invoking action and ignores stale callbacks after reopen", async () => {
    let finishClose: ((finished?: boolean) => void) | undefined;
    const timingMock = jest.mocked(withTiming);
    const confirm = jest.fn();
    const cancel = jest.fn();
    const sheet = (visible: boolean) => (
      <ThemeProvider>
        <AppBottomSheet
          dragDismissZone="header"
          onDismiss={cancel}
          primaryAction={{ label: "Confirm", onPress: confirm }}
          secondaryAction={{ label: "Cancel", onPress: cancel }}
          testID="animated-sheet"
          title="Position"
          visible={visible}
        />
      </ThemeProvider>
    );

    const { rerender } = await render(sheet(true));
    timingMock.mockClear();
    timingMock.mockImplementation((toValue, _config, callback) => {
      if (callback) {
        finishClose = callback;
      }
      return toValue;
    });

    await fireEvent.press(screen.getByText("Confirm"));
    await fireEvent.press(screen.getByText("Cancel"));
    await fireEvent.press(
      screen.getByTestId("animated-sheet-scrim", { includeHiddenElements: true }),
    );
    expect(confirm).not.toHaveBeenCalled();
    expect(cancel).not.toHaveBeenCalled();

    // Reopening before the old close callback resolves ignores the stale confirm.
    await rerender(sheet(false));
    await rerender(sheet(true));
    await act(async () => {
      finishClose?.(true);
    });
    expect(confirm).not.toHaveBeenCalled();
    expect(cancel).not.toHaveBeenCalled();
  });

  it("snaps open and closed without timing animations under reduced motion", async () => {
    jest.mocked(AccessibilityInfo.isReduceMotionEnabled).mockResolvedValue(true);
    const onDismiss = jest.fn();
    const timingMock = jest.mocked(withTiming);
    timingMock.mockClear();

    await render(
      <ThemeProvider>
        <AppBottomSheet
          dragDismissZone="header"
          onDismiss={onDismiss}
          primaryAction={{ label: "Done", onPress: onDismiss }}
          testID="reduced-sheet"
          title="Reduced"
          visible
        />
      </ThemeProvider>,
    );

    expect(timingMock).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText("Done"));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(timingMock).not.toHaveBeenCalled();
  });

  it("defers the slide-up entrance animation until layout reports the sheet height", async () => {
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
      await render(
        <ThemeProvider>
          <AppBottomSheet
            dragDismissZone="header"
            onDismiss={jest.fn()}
            testID="measured-entrance-sheet"
            title="Position"
            visible
          />
        </ThemeProvider>,
      );

      // Before onLayout reports the measured sheet height, entrance timing has not started.
      expect(timingMock).not.toHaveBeenCalled();
      expect(rafCallbacks).toHaveLength(0);

      const sheet = screen.getByTestId("measured-entrance-sheet");
      await act(() => {
        sheet.props.onLayout({ nativeEvent: { layout: { height: 540 } } });
      });

      expect(rafCallbacks).toHaveLength(1);
      expect(timingMock).not.toHaveBeenCalled();

      await act(() => {
        rafCallbacks[0]?.(16);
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
    }
  });

  it.each([
    ["dark", 320, 568],
    ["light", 390, 844],
    ["dark", 600, 960],
  ] as const)("renders across %s theme at %dx%d", async (scheme, width, height) => {
    Dimensions.set({ window: { ...originalWindow, width, height } });
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue(scheme);
    const onDismiss = jest.fn();
    await render(
      <ThemeProvider>
        <AppBottomSheet
          body="Responsive header drag sheet"
          dragDismissZone="header"
          onDismiss={onDismiss}
          primaryAction={{ label: "Confirm", onPress: jest.fn() }}
          secondaryAction={{ label: "Cancel", onPress: onDismiss }}
          testID="responsive-sheet"
          title="Position"
          visible
        >
          <Text>Body</Text>
        </AppBottomSheet>
      </ThemeProvider>,
    );

    expect(screen.getByTestId("responsive-sheet-drag-header")).toBeTruthy();
    await fireEvent.press(
      screen.getByTestId("responsive-sheet-scrim", { includeHiddenElements: true }),
    );
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("locks parent sheet scrolling while a PercentageSlider gesture is active and releases on end or interruption", async () => {
    function LockProbe() {
      const lock = useBottomSheetScrollLock();
      return (
        <>
          <Pressable onPress={() => lock?.acquire()} testID="probe-acquire" />
          <Pressable onPress={() => lock?.release()} testID="probe-release" />
        </>
      );
    }

    await render(
      <ThemeProvider>
        <AppBottomSheet
          dragDismissZone="header"
          onDismiss={jest.fn()}
          scrollTestID="lockable-sheet-scroll"
          testID="lockable-sheet"
          title="Position"
          visible
        >
          <LockProbe />
        </AppBottomSheet>
      </ThemeProvider>,
    );

    expect(screen.getByTestId("lockable-sheet-scroll").props.scrollEnabled).toBe(true);
    await fireEvent.press(screen.getByTestId("probe-acquire"));
    expect(screen.getByTestId("lockable-sheet-scroll").props.scrollEnabled).toBe(false);
    await fireEvent.press(screen.getByTestId("probe-release"));
    expect(screen.getByTestId("lockable-sheet-scroll").props.scrollEnabled).toBe(true);

    const acquire = jest.fn();
    const release = jest.fn();
    const onValueChange = jest.fn();
    const onSlidingComplete = jest.fn();
    await render(
      <GestureHandlerRootView>
        <ThemeProvider>
          <BottomSheetScrollLockContext.Provider value={{ acquire, release }}>
            <PercentageSlider
              label="Horizontal position"
              onSlidingComplete={onSlidingComplete}
              onValueChange={onValueChange}
              testID="lock-slider"
              value={50}
            />
          </BottomSheetScrollLockContext.Provider>
        </ThemeProvider>
      </GestureHandlerRootView>,
    );

    const slider = screen.getByTestId("lock-slider");
    await act(() => slider.props.onLayout({ nativeEvent: { layout: { width: 124 } } }));
    await act(async () => {
      fireGestureHandler(getByGestureTestId("lock-slider-gesture"), [
        { state: State.BEGAN, x: 32 },
        { state: State.ACTIVE, x: 72 },
        { state: State.CANCELLED, x: 0 },
      ]);
    });
    expect(acquire).toHaveBeenCalledTimes(1);
    expect(release).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenLastCalledWith(60);
    expect(onSlidingComplete).toHaveBeenCalledTimes(1);
    expect(onSlidingComplete).toHaveBeenLastCalledWith(60);
  });
});
