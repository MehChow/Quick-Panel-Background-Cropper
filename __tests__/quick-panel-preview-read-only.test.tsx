import { QuickPanelPreview } from "@/features/quick-panel/customize/components/QuickPanelPreview";
import type { QuickPanelPreset } from "@/features/quick-panel/model/types";
import { act, fireEvent, render } from "@testing-library/react-native";
import { Dimensions } from "react-native";

let mockGestureState: Record<string, unknown> | null = null;
const mockUseQuickPanelPreviewGestures = jest.fn(() => {
  if (!mockGestureState) {
    throw new Error("Read-only previews must not initialize gesture state.");
  }
  return mockGestureState;
});

jest.mock(
  "@/features/quick-panel/customize/hooks/useQuickPanelPreviewGestures",
  () => ({
    useQuickPanelPreviewGestures: () => mockUseQuickPanelPreviewGestures(),
  }),
);

jest.mock("react-native-gesture-handler", () => {
  const React = jest.requireActual("react");
  return {
    GestureDetector: ({ children }: { children: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
  };
});

jest.mock(
  "@/features/quick-panel/customize/components/QuickPanelPreviewStage",
  () => {
    const React = jest.requireActual("react");
    const { View } = jest.requireActual("react-native");
    return {
      QuickPanelPreviewStage: (
        props: Record<string, unknown> & {
          handleLayout: (event: unknown) => void;
        },
      ) =>
        React.createElement(View, {
          ...props,
          onLayout: props.handleLayout,
          testID: "mock-preview-stage",
        }),
    };
  },
);

const preset: QuickPanelPreset = {
  customizationArea: { height: 100, radius: 0, width: 100, x: 0, y: 0 },
  goodLockOrder: [],
  height: 100,
  id: "read-only-preview",
  label: "Read-only preview",
  panels: {},
  visualOrder: [],
  width: 100,
};
const transform = { scale: 0.5, x: -20, y: -30 };

const props = {
  buttonIdentifierAppearance: {
    circle: { color: "#666666", opacity: 70 },
    icon: { color: "#FFFFFF", opacity: 70 },
    label: { color: "#666666", opacity: 70 },
  },
  buttonPanelOpacity: 0.78,
  identifierPositions: { horizontal: 0.5, vertical: 0.5 },
  image: { height: 1000, uri: "file:///image.png", width: 1000 },
  onAdjustingChange: jest.fn(),
  onTransformChange: jest.fn(),
  preset,
  previewUri: "file:///preview.png",
  buttonIdentifierContentMode: "both" as const,
  transform,
};

describe("QuickPanelPreview layout state", () => {
  beforeEach(() => {
    mockGestureState = null;
    mockUseQuickPanelPreviewGestures.mockClear();
  });

  it.each([true, false])("fits the window, container and height cap (interactive=%s)", async (interactive) => {
    if (interactive) mockGestureState = { gesture: {}, sharedTransform: { value: transform } };
    const wide = { ...preset, customizationArea: { ...preset.customizationArea, width: 200 } };
    const preview = (maxHeight?: number) => (
      <QuickPanelPreview {...props} preset={wide} interactive={interactive} maxHeight={maxHeight} />
    );
    const screen = await render(preview());
    const stage = () => screen.getByTestId("mock-preview-stage").props;
    const { width, height } = Dimensions.get("window");
    expect(stage().previewRatio).toBe(2);
    expect(stage().previewWidth).toBe(Math.min(width, height * 0.46 * 2));
    await screen.rerender(preview(180));
    for (const [available, expected] of [[320, 320], [390, 360], [600, 360]]) {
      await fireEvent(screen.root!, "layout", { nativeEvent: { layout: { width: available } } });
      expect(stage().previewWidth).toBe(expected);
      expect(stage().previewUri).toBe(props.previewUri);
    }
  });

  it("uses its measured layout directly without initializing gesture state", async () => {
    const screen = await render(
      <QuickPanelPreview {...props} interactive={false} maxHeight={200} />,
    );

    const stage = screen.getByTestId("mock-preview-stage");
    await act(async () => {
      await fireEvent(stage, "layout", {
        nativeEvent: { layout: { height: 200, width: 200, x: 0, y: 0 } },
      });
    });

    expect(screen.getByTestId("mock-preview-stage").props).toMatchObject({
      layoutScale: 2,
      previewScale: 2,
      transform,
    });
    expect(mockUseQuickPanelPreviewGestures).not.toHaveBeenCalled();
  });

  it("uses the measured layout scale instead of the gesture synchronization value", async () => {
    mockGestureState = {
      gesture: {},
      handleLayout: jest.fn(),
      layoutScale: 2,
      sharedScale: { get: () => 1, set: jest.fn() },
      sharedTransform: {
        get: () => transform,
        set: jest.fn(),
      },
    };

    const screen = await render(
      <QuickPanelPreview {...props} maxHeight={200} />,
    );

    expect(screen.getByTestId("mock-preview-stage").props.previewScale).toBe(2);
  });
});
