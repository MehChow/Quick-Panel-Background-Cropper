import { act, fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { GestureHandlerRootView, State } from "react-native-gesture-handler";
import {
  fireGestureHandler,
  getByGestureTestId,
} from "react-native-gesture-handler/jest-utils";

const render = (ui: ReactElement) =>
  rtlRender(<GestureHandlerRootView>{ui}</GestureHandlerRootView>);
import { CustomizeScreen } from "@/features/quick-panel/customize/CustomizeScreen";
import type { QuickPanelPreset } from "@/features/quick-panel/model/types";

const mockUseCustomizeScreen = jest.fn();
const mockUseSequentialExport = jest.fn();
let mockPreviewProps: Record<string, unknown> | null = null;
let mockExportProps: Record<string, unknown> | null = null;
let mockActionProps: Record<string, unknown> | null = null;
const mockActivePreset = {
  id: "test-controls",
  label: "Test Controls",
  width: 100,
  height: 100,
  customizationArea: { x: 0, y: 0, width: 100, height: 100, radius: 0 },
  panels: {},
  visualOrder: [],
  goodLockOrder: [],
} satisfies QuickPanelPreset;

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 40, bottom: 24, left: 0, right: 0 }),
}));
jest.mock("reanimated-color-picker", () => {
  const React = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  const Picker = React.forwardRef(
    (
      props: { children: React.ReactNode },
      ref: React.ForwardedRef<{ setColor: (color: string) => void }>,
    ) => {
      React.useImperativeHandle(ref, () => ({ setColor: jest.fn() }));
      return React.createElement(View, { testID: "mock-color-picker" }, props.children);
    },
  );
  const part = (testID: string) => (props: Record<string, unknown>) =>
    React.createElement(View, { ...props, testID });
  const colorKit = { HEX: (value: string) => value.slice(0, 7), runOnUI: () => colorKit };
  return {
    __esModule: true,
    default: Picker,
    BrightnessSlider: part("mock-brightness"),
    Panel3: part("mock-panel"),
    colorKit,
    useColorPickerContext: () => ({ alphaValue: { value: 1 }, brightnessValue: { value: 70 } }),
  };
});
jest.mock("expo-router", () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }));
jest.mock("react-i18next", () => ({
  initReactI18next: { init: jest.fn(), type: "3rdParty" },
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

jest.mock("@/features/quick-panel/customize/components/CustomizeActions", () => ({
  CustomizeActions: (props: Record<string, unknown>) => {
    mockActionProps = props;
    return null;
  },
}));

jest.mock("@/features/quick-panel/customize/components/ImagePickerCard", () => ({
  ImagePickerCard: () => null,
}));

jest.mock("@/features/quick-panel/customize/components/QuickPanelPreview", () => ({
  QuickPanelPreview: (props: Record<string, unknown>) => {
    mockPreviewProps = props;
    return null;
  },
}));

jest.mock("@/features/quick-panel/customize/components/ExportSurfaceHost", () => ({
  ExportSurfaceHost: (props: Record<string, unknown>) => {
    mockExportProps = props;
    const React = jest.requireActual("react");
    const { Text } = jest.requireActual("react-native");
    return React.createElement(Text, null, "export-surfaces");
  },
}));

jest.mock("@/features/quick-panel/customize/hooks/useCustomizeScreen", () => ({
  useCustomizeScreen: () => mockUseCustomizeScreen(),
}));

jest.mock("@/features/quick-panel/customize/hooks/useCustomizePreviewImage", () => ({
  useCustomizePreviewImage: (image: { uri: string } | null) => ({
    isPreparingPreview: false,
    previewUri: image?.uri ?? "",
  }),
}));

jest.mock("@/features/quick-panel/customize/hooks/useSequentialExport", () => ({
  useSequentialExport: () => mockUseSequentialExport(),
}));

function createSequentialState(
  isActive: boolean,
  preset: QuickPanelPreset = mockActivePreset,
) {
  const firstPanelId = preset.goodLockOrder[0];
  const activePanel = isActive
    ? (firstPanelId ? preset.panels[firstPanelId] : null) ?? {
        id: "buttonBox" as const,
        label: "Button box",
        fileName: "01-button-box.png",
        family: "control" as const,
        rect: { x: 0, y: 0, width: 100, height: 100, radius: 0 },
      }
    : null;
  return {
    activePanel,
    activeToken: activePanel ? { panelId: activePanel.id, runId: 1 } : null,
    exportRef: { current: null },
    markIdentifierReady: jest.fn(),
    markImageReady: jest.fn(),
    startExport: jest.fn(),
  };
}

function createScreenState(
  activePreset: QuickPanelPreset = mockActivePreset,
) {
  return {
    activePreset,
    error: null,
    exportImages: jest.fn(),
    image: { height: 2000, uri: "file:///image.jpg", width: 1500 },
    isExporting: false,
    isPreviewAdjusting: false,
    isProcessingImage: false,
    notice: null,
    pickImage: jest.fn(),
    refs: {
      brightness: { current: null },
      buttonBox: { current: null },
      mediaPlayer: { current: null },
      volume: { current: null },
    },
    resetFit: jest.fn(),
    canReset: false,
    selectedAdvancedTarget: "controls",
    setIsPreviewAdjusting: jest.fn(),
    setIsExportSurfaceReady: jest.fn(),
    setTransform: jest.fn(),
    transform: { scale: 1, x: 0, y: 0 },
    goToAdvancedCalibration: jest.fn(),
  };
}

async function slide(id: string, percent: number) {
  const slider = screen.getByTestId(id);
  await act(() => slider.props.onLayout({ nativeEvent: { layout: { width: 124 } } }));
  const x = percent + 12;
  if (slider.props.onResponderGrant) {
    const event = { nativeEvent: { locationX: x } };
    await fireEvent(slider, "responderGrant", event);
    await fireEvent(slider, "responderRelease", event);
    return;
  }
  await act(async () => {
    fireGestureHandler(getByGestureTestId(`${id}-gesture`), [
      { state: State.BEGAN, x },
      { state: State.ACTIVE, x },
      { state: State.END, x },
    ]);
  });
}

describe("CustomizeScreen export surfaces", () => {
  beforeEach(() => {
    mockPreviewProps = null;
    mockExportProps = null;
    mockActionProps = null;
    mockUseSequentialExport.mockReturnValue(createSequentialState(false));
  });

  it("does not mount export surfaces during normal preview", async () => {
    mockUseCustomizeScreen.mockReturnValue(createScreenState());

    await render(<CustomizeScreen />);

    expect(screen.queryByText("export-surfaces")).toBeNull();
    expect(mockPreviewProps).not.toHaveProperty("showSourceImageContext");
    expect(mockActionProps).not.toHaveProperty("showSourceImageContext");
    expect(mockActionProps).not.toHaveProperty(
      "onShowSourceImageContextChange",
    );
  });

  it("mounts export surfaces only while export rendering is needed", async () => {
    mockUseCustomizeScreen.mockReturnValue(createScreenState());
    mockUseSequentialExport.mockReturnValue(createSequentialState(true));

    await render(<CustomizeScreen />);

    expect(screen.getByText("export-surfaces")).toBeTruthy();
    expect(mockPreviewProps).not.toHaveProperty("showSourceImageContext");
    expect(mockActionProps).not.toHaveProperty("showSourceImageContext");
    expect(mockActionProps).not.toHaveProperty(
      "onShowSourceImageContextChange",
    );
    expect(mockExportProps).not.toHaveProperty("showSourceImageContext");
    expect(mockExportProps).not.toHaveProperty(
      "onShowSourceImageContextChange",
    );
  });

  it("persists Button customization controls and keeps preview/export synchronized", async () => {
    const buttonPreset = {
      ...mockActivePreset,
      id: "test-buttons",
      panels: {
        "button-1": {
          id: "button-1" as const,
          label: "Wi-Fi",
          fileName: "01-wi-fi.png",
          family: "button" as const,
          rect: { x: 0, y: 0, width: 100, height: 50, radius: 0 },
          buttonIdentifier: {
            columnSpan: 2,
            rowSpan: 1,
            iconName: "wifi" as const,
            referenceCellSize: 50,
          },
        },
        "button-2": {
          id: "button-2" as const,
          label: "Bluetooth",
          fileName: "02-bluetooth.png",
          family: "button" as const,
          rect: { x: 0, y: 50, width: 50, height: 100, radius: 0 },
          buttonIdentifier: {
            columnSpan: 1,
            rowSpan: 2,
            iconName: "bluetooth" as const,
            referenceCellSize: 50,
          },
        },
        "button-3": {
          id: "button-3" as const,
          label: "Smart View",
          fileName: "03-smart-view.png",
          family: "button" as const,
          rect: { x: 50, y: 50, width: 50, height: 50, radius: 0 },
          buttonIdentifier: {
            columnSpan: 1,
            rowSpan: 1,
            iconName: "scan" as const,
            referenceCellSize: 50,
          },
        },
      },
      visualOrder: ["button-1" as const, "button-2" as const, "button-3" as const],
      goodLockOrder: ["button-1" as const, "button-2" as const, "button-3" as const],
    } satisfies QuickPanelPreset;
    mockUseCustomizeScreen.mockReturnValue(createScreenState(buttonPreset));
    mockUseSequentialExport.mockReturnValue(
      createSequentialState(true, buttonPreset),
    );

    const mounted = await render(<CustomizeScreen />);

    expect(mockPreviewProps).toMatchObject({
      buttonIdentifierAppearance: {
        circle: { color: "#666666", opacity: 70 },
        icon: { color: "#FFFFFF", opacity: 70 },
        label: { color: "#666666", opacity: 70 },
      },
      buttonPanelOpacity: 0.6,
      identifierPositions: {
        arrangement: "together",
        horizontal: 0.5,
        horizontalPadding: 0.35,
        vertical: 0.5,
      },
      buttonIdentifierContentMode: "both",
    });
    expect(mockExportProps).toMatchObject({
      buttonIdentifierAppearance: {
        circle: { color: "#666666", opacity: 70 },
        icon: { color: "#FFFFFF", opacity: 70 },
        label: { color: "#666666", opacity: 70 },
      },
      buttonPanelOpacity: 0.6,
      identifierPositions: {
        arrangement: "together",
        horizontal: 0.5,
        horizontalPadding: 0.35,
        vertical: 0.5,
      },
      buttonIdentifierContentMode: "both",
    });

    // Opening Position and cancelling discards edits without altering preview or export.
    await fireEvent.press(screen.getByTestId("button-adjustment-identifier-tab"));
    await fireEvent.press(screen.getByTestId("button-identifier-position-trigger"));
    await slide("horizontal-identifier-position-slider", 12);
    await fireEvent.press(screen.getByTestId("position-arrangement-apart"));
    await slide("horizontal-identifier-padding-slider", 88);
    await slide("vertical-identifier-position-slider", 25);
    await fireEvent.press(screen.getByTestId("position-sheet-cancel"));
    expect(mockPreviewProps).toMatchObject({
      identifierPositions: {
        arrangement: "together",
        horizontal: 0.5,
        horizontalPadding: 0.35,
        vertical: 0.5,
      },
    });

    // Confirming commits Together offset, Apart padding and Vertical position atomically.
    await fireEvent.press(screen.getByTestId("button-identifier-position-trigger"));
    await slide("horizontal-identifier-position-slider", 35);
    await fireEvent.press(screen.getByTestId("position-arrangement-apart"));
    await slide("horizontal-identifier-padding-slider", 64);
    await slide("vertical-identifier-position-slider", 80);
    await fireEvent.press(screen.getByTestId("position-sheet-confirm"));
    expect(mockPreviewProps).toMatchObject({
      buttonIdentifierAppearance: {
        circle: { color: "#666666", opacity: 70 },
        icon: { color: "#FFFFFF", opacity: 70 },
        label: { color: "#666666", opacity: 70 },
      },
      buttonPanelOpacity: 0.6,
      identifierPositions: {
        arrangement: "apart",
        horizontal: 0.35,
        horizontalPadding: 0.64,
        vertical: 0.8,
      },
    });
    expect(mockExportProps).toMatchObject({
      buttonIdentifierAppearance: {
        circle: { color: "#666666", opacity: 70 },
        icon: { color: "#FFFFFF", opacity: 70 },
        label: { color: "#666666", opacity: 70 },
      },
      buttonPanelOpacity: 0.6,
      identifierPositions: {
        arrangement: "apart",
        horizontal: 0.35,
        horizontalPadding: 0.64,
        vertical: 0.8,
      },
    });

    // Confirming independent per-part Appearance immediately feeds live preview, export surface and relaunch
    await fireEvent.press(screen.getByTestId("button-identifier-color-trigger"));
    await fireEvent.press(screen.getByTestId("appearance-tab-parts"));
    await fireEvent.press(screen.getByTestId("appearance-hex-trigger"));
    await fireEvent.changeText(screen.getByTestId("button-identifier-hex-input"), "#D5BDF7");
    await fireEvent.press(screen.getByTestId("appearance-hex-confirm"));
    await slide("appearance-opacity-slider", 82);
    await fireEvent.press(screen.getByTestId("appearance-part-icon"));
    await fireEvent.press(screen.getByTestId("appearance-hex-trigger"));
    await fireEvent.changeText(screen.getByTestId("button-identifier-hex-input"), "#2E1C45");
    await fireEvent.press(screen.getByTestId("appearance-hex-confirm"));
    await slide("appearance-opacity-slider", 100);
    await fireEvent.press(screen.getByTestId("appearance-part-label"));
    await fireEvent.press(screen.getByTestId("appearance-hex-trigger"));
    await fireEvent.changeText(screen.getByTestId("button-identifier-hex-input"), "#FFDAA8");
    await fireEvent.press(screen.getByTestId("appearance-hex-confirm"));
    await slide("appearance-opacity-slider", 95);
    await fireEvent.press(screen.getByTestId("button-appearance-confirm"));
    const confirmedAppearance = {
      circle: { color: "#D5BDF7", opacity: 82 },
      icon: { color: "#2E1C45", opacity: 100 },
      label: { color: "#FFDAA8", opacity: 95 },
    };
    expect(mockPreviewProps).toMatchObject({ buttonIdentifierAppearance: confirmedAppearance });
    expect(mockExportProps).toMatchObject({ buttonIdentifierAppearance: confirmedAppearance });

    await fireEvent.press(screen.getByTestId("button-adjustment-image-tab"));
    await slide("button-panel-opacity-slider", 35);
    expect(mockPreviewProps).toMatchObject({ buttonPanelOpacity: 0.35 });
    expect(mockExportProps).toMatchObject({ buttonPanelOpacity: 0.35 });

    await fireEvent.press(screen.getByTestId("button-adjustment-identifier-tab"));
    await fireEvent.press(screen.getByTestId("button-content-none"));
    expect(mockPreviewProps).toMatchObject({
      buttonIdentifierAppearance: confirmedAppearance,
      buttonPanelOpacity: 0.35,
      buttonIdentifierContentMode: "none",
    });
    expect(mockExportProps).toMatchObject({
      buttonIdentifierAppearance: confirmedAppearance,
      buttonPanelOpacity: 0.35,
      buttonIdentifierContentMode: "none",
    });

    await fireEvent.press(screen.getByTestId("button-content-icon"));
    expect(mockExportProps).toMatchObject({
      buttonIdentifierAppearance: confirmedAppearance,
      buttonPanelOpacity: 0.35,
      identifierPositions: {
        arrangement: "apart",
        horizontal: 0.35,
        horizontalPadding: 0.64,
        vertical: 0.8,
      },
      buttonIdentifierContentMode: "icon",
    });

    await mounted.unmount();
    await render(<CustomizeScreen />);
    expect(mockPreviewProps).toMatchObject({
      buttonIdentifierAppearance: confirmedAppearance,
      buttonPanelOpacity: 0.35,
      identifierPositions: {
        arrangement: "apart",
        horizontal: 0.35,
        horizontalPadding: 0.64,
        vertical: 0.8,
      },
      buttonIdentifierContentMode: "icon",
    });
  });

  it("keeps mixed combined Button intensity synchronized for preview and export", async () => {
    const mixedPreset = {
      ...mockActivePreset,
      id: "test-combined",
      panels: {
        brightness: {
          id: "brightness" as const,
          label: "Brightness",
          fileName: "01-brightness.png",
          family: "control" as const,
          rect: { x: 0, y: 0, width: 100, height: 50, radius: 0 },
        },
        "button-1": {
          id: "button-1" as const,
          label: "Wi-Fi",
          fileName: "02-wi-fi.png",
          family: "button" as const,
          rect: { x: 0, y: 50, width: 100, height: 50, radius: 0 },
          buttonIdentifier: {
            columnSpan: 2,
            rowSpan: 1,
            iconName: "wifi" as const,
            referenceCellSize: 50,
          },
        },
        "button-2": {
          id: "button-2" as const,
          label: "Bluetooth",
          fileName: "03-bluetooth.png",
          family: "button" as const,
          rect: { x: 0, y: 100, width: 100, height: 50, radius: 0 },
          buttonIdentifier: {
            columnSpan: 2,
            rowSpan: 1,
            iconName: "bluetooth" as const,
            referenceCellSize: 50,
          },
        },
      },
      visualOrder: ["brightness", "button-1", "button-2"] as const,
      goodLockOrder: ["brightness", "button-1", "button-2"] as const,
    } satisfies QuickPanelPreset;
    mockUseCustomizeScreen.mockReturnValue({
      ...createScreenState(mixedPreset),
      selectedAdvancedTarget: "combined",
    });
    mockUseSequentialExport.mockReturnValue(
      createSequentialState(true, mixedPreset),
    );

    await render(<CustomizeScreen />);

    expect(mockPreviewProps).toMatchObject({ buttonPanelOpacity: 0.6 });
    expect(mockExportProps).toMatchObject({ buttonPanelOpacity: 0.6 });

    await fireEvent.press(screen.getByTestId("button-adjustment-image-tab"));
    await slide("button-panel-opacity-slider", 35);

    expect(mockPreviewProps).toMatchObject({ buttonPanelOpacity: 0.35 });
    expect(mockExportProps).toMatchObject({ buttonPanelOpacity: 0.35 });
  });

  it("shares identifier content across Button targets while keeping photo intensity independent and Controls-only untabbed", async () => {
    const buttonsPreset = {
      ...mockActivePreset,
      id: "buttons-shared",
      panels: {
        "button-1": {
          id: "button-1" as const,
          label: "Wi-Fi",
          fileName: "01-wi-fi.png",
          family: "button" as const,
          rect: { x: 0, y: 0, width: 100, height: 50, radius: 0 },
          buttonIdentifier: {
            columnSpan: 2,
            rowSpan: 1,
            iconName: "wifi" as const,
            referenceCellSize: 50,
          },
        },
      },
      visualOrder: ["button-1" as const],
      goodLockOrder: ["button-1" as const],
    } satisfies QuickPanelPreset;
    const combinedPreset = {
      ...buttonsPreset,
      id: "combined-shared",
      panels: {
        brightness: {
          id: "brightness" as const,
          label: "Brightness",
          fileName: "01-brightness.png",
          family: "control" as const,
          rect: { x: 0, y: 0, width: 100, height: 50, radius: 0 },
        },
        ...buttonsPreset.panels,
      },
      visualOrder: ["brightness" as const, "button-1" as const],
      goodLockOrder: ["brightness" as const, "button-1" as const],
    } satisfies QuickPanelPreset;
    const controlsPreset = {
      ...mockActivePreset,
      id: "controls-only",
      panels: {
        brightness: combinedPreset.panels.brightness,
      },
      visualOrder: ["brightness" as const],
      goodLockOrder: ["brightness" as const],
    } satisfies QuickPanelPreset;

    mockUseCustomizeScreen.mockReturnValue({
      ...createScreenState(buttonsPreset),
      selectedAdvancedTarget: "buttons",
    });
    const first = await render(<CustomizeScreen />);
    await slide("button-panel-opacity-slider", 42);
    await fireEvent.press(screen.getByTestId("button-adjustment-identifier-tab"));
    await fireEvent.press(screen.getByTestId("button-content-icon"));
    await first.unmount();

    mockUseCustomizeScreen.mockReturnValue({
      ...createScreenState(combinedPreset),
      selectedAdvancedTarget: "combined",
    });
    const second = await render(<CustomizeScreen />);
    expect(mockPreviewProps).toMatchObject({
      buttonIdentifierContentMode: "icon",
      buttonPanelOpacity: 0.6,
    });
    await slide("button-panel-opacity-slider", 85);
    await second.unmount();

    mockUseCustomizeScreen.mockReturnValue({
      ...createScreenState(buttonsPreset),
      selectedAdvancedTarget: "buttons",
    });
    const third = await render(<CustomizeScreen />);
    expect(mockPreviewProps).toMatchObject({
      buttonIdentifierContentMode: "icon",
      buttonPanelOpacity: 0.42,
    });
    await third.unmount();

    mockUseCustomizeScreen.mockReturnValue({
      ...createScreenState(controlsPreset),
      selectedAdvancedTarget: "controls",
    });
    await render(<CustomizeScreen />);
    expect(screen.queryByTestId("button-adjustment-identifier-tab")).toBeNull();
    expect(screen.queryByTestId("button-panel-opacity-slider")).toBeNull();
  });
});
