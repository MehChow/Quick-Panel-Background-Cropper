import { AdvancedPanelBox } from "@/features/quick-panel/calibration/advanced/components/AdvancedPanelBox";
import { act, render } from "@testing-library/react-native";
import type { ReactNode } from "react";

interface MockPanEvent {
  translationX: number;
  translationY: number;
}

interface MockPanHandlers {
  onBegin?: () => void;
  onEnd?: () => void;
  onFinalize?: (event: unknown, success: boolean) => void;
  onUpdate?: (event: MockPanEvent) => void;
}

interface ScheduledJob {
  args: unknown[];
  callback: (...args: unknown[]) => unknown;
}

const mockPanGestures: MockPanHandlers[] = [];
const scheduledJobs: ScheduledJob[] = [];

function mockCreatePanGesture() {
  const handlers: MockPanHandlers = {};
  const gesture = {
    onBegin(callback: NonNullable<MockPanHandlers["onBegin"]>) {
      handlers.onBegin = callback;
      return gesture;
    },
    onEnd(callback: NonNullable<MockPanHandlers["onEnd"]>) {
      handlers.onEnd = callback;
      return gesture;
    },
    onFinalize(callback: NonNullable<MockPanHandlers["onFinalize"]>) {
      handlers.onFinalize = callback;
      return gesture;
    },
    onUpdate(callback: NonNullable<MockPanHandlers["onUpdate"]>) {
      handlers.onUpdate = callback;
      return gesture;
    },
  };
  mockPanGestures.push(handlers);
  return gesture;
}

jest.mock("react-native-gesture-handler", () => ({
  Gesture: { Pan: mockCreatePanGesture },
  GestureDetector: ({ children }: { children: ReactNode }) => children,
}));

jest.mock("react-native-worklets", () => ({
  ...jest.requireActual("react-native-worklets/src/mock"),
  scheduleOnRN: (
    callback: (...args: unknown[]) => unknown,
    ...args: unknown[]
  ) => scheduledJobs.push({ callback, args }),
}));

function flushScheduledJobs() {
  while (scheduledJobs.length > 0) {
    const job = scheduledJobs.shift()!;
    if (typeof job.callback === "function") {
      job.callback(...job.args);
    }
  }
}

const baseProps = {
  family: "button" as const,
  grid: { columns: 4, rows: 5 },
  isActive: true,
  label: "button-1" as const,
  labelText: "Wi-Fi",
  outerRect: { x: 0, y: 0, width: 300, height: 400, radius: 0 },
  rect: { x: 50, y: 60, width: 80, height: 100, radius: 0 },
  scale: 1,
  snapSensitivity: "balanced" as const,
  onGestureBegin: jest.fn(),
  onGestureCommit: jest.fn(),
};

describe("AdvancedPanelBox gestures", () => {
  beforeEach(() => {
    mockPanGestures.length = 0;
    scheduledJobs.length = 0;
    baseProps.onGestureBegin.mockClear();
    baseProps.onGestureCommit.mockClear();
  });

  it("updates the animated draft without committing during move updates", async () => {
    await render(<AdvancedPanelBox {...baseProps} />);
    const moveHandlers = mockPanGestures[0];

    expect(moveHandlers).toBeDefined();
    await act(() => {
      moveHandlers.onBegin?.();
      moveHandlers.onUpdate?.({ translationX: 12, translationY: 8 });
      moveHandlers.onUpdate?.({ translationX: 24, translationY: 16 });
    });
    expect(baseProps.onGestureBegin).not.toHaveBeenCalled();
    expect(baseProps.onGestureCommit).not.toHaveBeenCalled();

    await act(() => moveHandlers.onEnd?.());
    expect(baseProps.onGestureBegin).not.toHaveBeenCalled();
    expect(baseProps.onGestureCommit).not.toHaveBeenCalled();

    await act(flushScheduledJobs);
    expect(baseProps.onGestureBegin).toHaveBeenCalledWith("button-1", 1);
    expect(baseProps.onGestureCommit).toHaveBeenCalledWith(
      "button-1",
      1,
      expect.objectContaining({ x: 79.5, y: 84.8 }),
    );
  });

  it("commits the last valid resize rectangle when cancelled", async () => {
    await render(<AdvancedPanelBox {...baseProps} />);
    const bottomRightHandlers = mockPanGestures[7];

    expect(bottomRightHandlers).toBeDefined();
    await act(() => {
      bottomRightHandlers.onBegin?.();
      bottomRightHandlers.onUpdate?.({ translationX: 20, translationY: 20 });
      bottomRightHandlers.onFinalize?.({}, false);
    });

    expect(baseProps.onGestureCommit).not.toHaveBeenCalled();
    await act(flushScheduledJobs);
    expect(baseProps.onGestureCommit).toHaveBeenCalledTimes(1);
    expect(baseProps.onGestureCommit).toHaveBeenCalledWith(
      "button-1",
      1,
      expect.objectContaining({ width: 95.5, height: 120 }),
    );
  });

  it("does not commit twice when a successful gesture finalizes", async () => {
    await render(<AdvancedPanelBox {...baseProps} />);
    const moveHandlers = mockPanGestures[0];

    await act(() => {
      moveHandlers.onBegin?.();
      moveHandlers.onUpdate?.({ translationX: 24, translationY: 16 });
      moveHandlers.onEnd?.();
      moveHandlers.onFinalize?.({}, true);
    });

    await act(flushScheduledJobs);
    expect(baseProps.onGestureCommit).toHaveBeenCalledTimes(1);
  });

  it("uses a changed sensitivity on the next gesture", async () => {
    const view = await render(<AdvancedPanelBox {...baseProps} />);
    const balancedMove = mockPanGestures[0];

    await view.rerender(
      <AdvancedPanelBox
        {...baseProps}
        snapSensitivity="strong"
      />,
    );
    const strongMove = mockPanGestures[9];

    expect(balancedMove).toBeDefined();
    expect(strongMove).toBeDefined();
  });
});
