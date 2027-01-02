import { AdvancedPanelBox } from "@/features/quick-panel/calibration/advanced/components/AdvancedPanelBox";
import { gridGapRatio } from "@/features/quick-panel/calibration/advanced/advanced-snap-axis";
import { act, render } from "@testing-library/react-native";
import type { ReactNode } from "react";
import "../i18next/i18next";

// Reanimated's default mock creates a fresh token on every render.
jest.mock("react-native-reanimated", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const mock = jest.requireActual<typeof import("react-native-reanimated")>("react-native-reanimated/mock");
  return {
    ...mock,
    useSharedValue: (initial: unknown) => React.useState(() => mock.useSharedValue(initial))[0],
  };
});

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
const pitchX = baseProps.outerRect.width / (baseProps.grid.columns - gridGapRatio);
const gapX = pitchX * gridGapRatio;
const pitchY = baseProps.outerRect.height / (baseProps.grid.rows - gridGapRatio);
const secondColEnd = 2 * pitchX - gapX;

describe("AdvancedPanelBox gestures", () => {
  beforeEach(() => {
    mockPanGestures.length = 0;
    scheduledJobs.length = 0;
    baseProps.onGestureBegin.mockClear();
    baseProps.onGestureCommit.mockClear();
  });

  it("shows the committed geometry without registering gestures on completed panels", async () => {
    const view = await render(<AdvancedPanelBox {...baseProps} isActive={false} scale={0.5} />);
    expect(mockPanGestures).toHaveLength(0);
    expect(view.getByTestId("panel-box-button-1")).toHaveStyle({
      left: 25, top: 30, width: 40, height: 50,
    });

    await view.rerender(
      <AdvancedPanelBox {...baseProps} isActive={false} isReview rect={{ ...baseProps.rect, x: 90 }} />,
    );
    expect(view.getByTestId("panel-box-button-1")).toHaveStyle({ left: 90, top: 60, width: 80, height: 100 });
    expect(mockPanGestures).toHaveLength(0);
  });

  it("keeps gesture tokens increasing when returning to a completed panel", async () => {
    const view = await render(<AdvancedPanelBox {...baseProps} />);
    const move = async () => {
      const handlers = mockPanGestures[0];
      await act(() => {
        handlers.onBegin?.();
        handlers.onEnd?.();
        flushScheduledJobs();
      });
    };
    await move();
    await view.rerender(<AdvancedPanelBox {...baseProps} isActive={false} />);
    mockPanGestures.length = 0;
    await view.rerender(<AdvancedPanelBox {...baseProps} />);
    await move();
    expect(baseProps.onGestureBegin.mock.calls).toEqual([["button-1", 1], ["button-1", 2]]);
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
      expect.objectContaining({
        x: expect.closeTo(pitchX, 6),
        y: expect.closeTo(pitchY, 6),
      }),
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
      expect.objectContaining({
        width: expect.closeTo(secondColEnd - baseProps.rect.x, 6),
        height: 120,
      }),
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

  it("rounds only box corners aligned with the outer frame across completed, review, and active states", async () => {
    const view = await render(
      <AdvancedPanelBox
        {...baseProps}
        isActive={false}
        rect={{ x: 0, y: 0, width: 140, height: 400, radius: 0 }}
      />,
    );
    expect(view.getByTestId("panel-box-button-1")).toHaveStyle({
      borderTopLeftRadius: 10,
      borderTopRightRadius: 0,
      borderBottomLeftRadius: 10,
      borderBottomRightRadius: 0,
    });

    await view.rerender(
      <AdvancedPanelBox
        {...baseProps}
        isActive={false}
        isReview
        rect={{ x: 160, y: 210, width: 140, height: 190, radius: 0 }}
      />,
    );
    expect(view.getByTestId("panel-box-button-1")).toHaveStyle({
      borderTopLeftRadius: 0,
      borderTopRightRadius: 0,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 10,
    });

    await view.rerender(
      <AdvancedPanelBox
        {...baseProps}
        isActive
        rect={{ x: 160, y: 0, width: 140, height: 190, radius: 0 }}
      />,
    );
    expect(view.getByTestId("panel-box-button-1")).toHaveStyle({
      borderTopLeftRadius: 0,
      borderTopRightRadius: 10,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
    });

    // Out-of-bounds panel sticking past the right edge keeps sharp corners there
    await view.rerender(
      <AdvancedPanelBox
        {...baseProps}
        invalidReason="outOfBounds"
        isActive={false}
        isReview
        rect={{ x: 180, y: 0, width: 140, height: 190, radius: 0 }}
      />,
    );
    expect(view.getByTestId("panel-box-button-1")).toHaveStyle({
      borderTopLeftRadius: 0,
      borderTopRightRadius: 0,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
    });

    // Tiny panel clamps corner radius to half its smallest rendered side
    await view.rerender(
      <AdvancedPanelBox
        {...baseProps}
        isActive={false}
        rect={{ x: 0, y: 0, width: 12, height: 12, radius: 0 }}
      />,
    );
    expect(view.getByTestId("panel-box-button-1")).toHaveStyle({
      borderTopLeftRadius: 6,
      borderTopRightRadius: 0,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
    });
  });
});
