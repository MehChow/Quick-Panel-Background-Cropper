import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { BackHandler, Dimensions } from "react-native";
import { CustomizeScreen } from "@/features/quick-panel/customize/CustomizeScreen";
import { ExportStageError } from "@/features/quick-panel/model/export-status";
import type { QuickPanelPreset } from "@/features/quick-panel/model/types";
import { createInitialQuickPanelStateData } from "@/features/quick-panel/store/quick-panel-defaults";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import i18n from "../i18next/i18next";

const mockCapturePanelExport = jest.fn();
const mockCleanupCapturedExports = jest.fn();
const mockPrefetch = jest.fn();
const mockReplace = jest.fn();
const mockSaveCapturedExports = jest.fn();
const capturedSurfaceProps: Array<Record<string, unknown>> = [];

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 40, bottom: 24, left: 0, right: 0 }),
}));
jest.mock("expo-router", () => ({
  useRouter: () => ({ back: jest.fn(), push: jest.fn(), replace: mockReplace }),
}));
jest.mock("expo-image", () => {
  const React = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  const Image = (props: Record<string, unknown>) => React.createElement(View, props);
  Image.prefetch = (...args: unknown[]) => mockPrefetch(...args);
  return { Image };
});
jest.mock("@/features/quick-panel/customize/services/export-files", () => ({
  capturePanelExport: (...args: unknown[]) => mockCapturePanelExport(...args),
  cleanupCapturedExports: (...args: unknown[]) => mockCleanupCapturedExports(...args),
  saveCapturedExports: (...args: unknown[]) => mockSaveCapturedExports(...args),
}));
jest.mock("@/features/quick-panel/customize/schedule-export-work", () => ({
  scheduleExportWork: (work: () => void) => {
    work();
    return { cancel: jest.fn() };
  },
}));
jest.mock("@/features/quick-panel/customize/hooks/useCustomizePreviewImage", () => ({
  useCustomizePreviewImage: (image: { uri: string } | null) => ({
    isPreparingPreview: false,
    previewUri: image ? "file:///preview-proxy.png" : "",
  }),
}));
jest.mock("@/features/quick-panel/customize/components/QuickPanelPreview", () => ({
  QuickPanelPreview: () => {
    const React = jest.requireActual("react");
    const { View } = jest.requireActual("react-native");
    return React.createElement(View, { testID: "quick-panel-preview" });
  },
}));
jest.mock("@/features/quick-panel/customize/components/StaticQuickPanelPreview", () => ({
  StaticQuickPanelPreview: () => {
    const React = jest.requireActual("react");
    const { View } = jest.requireActual("react-native");
    return React.createElement(View, { testID: "static-quick-panel-preview" });
  },
}));
jest.mock("@/features/quick-panel/customize/components/ExportSurface", () => {
  const React = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  return {
    ExportSurface: (props: Record<string, unknown>) => {
      capturedSurfaceProps.push(props);
      const panel = props.panel as { id: string };
      return React.createElement(
        View,
        { testID: `mock-export-surface-${panel.id}` },
        React.createElement(View, {
          onSignal: props.onImageLoad,
          testID: `export-image-ready-${panel.id}`,
        }),
        React.createElement(View, {
          onSignal: props.onIdentifierPositionReady,
          testID: `export-identifier-ready-${panel.id}`,
        }),
      );
    },
  };
});

const combinedPreset: QuickPanelPreset = {
  id: "test-combined-export",
  label: "Combined",
  width: 300,
  height: 400,
  customizationArea: { x: 0, y: 0, width: 300, height: 400, radius: 0 },
  panels: {
    buttonBox: {
      id: "buttonBox",
      label: "Button box",
      fileName: "01-control-button-box.png",
      family: "control",
      rect: { x: 0, y: 0, width: 300, height: 100, radius: 0 },
    },
    "button-1": {
      id: "button-1",
      label: "Wi-Fi",
      fileName: "02-button-wi-fi.png",
      family: "button",
      rect: { x: 0, y: 120, width: 200, height: 100, radius: 0 },
      buttonIdentifier: {
        columnSpan: 2,
        rowSpan: 1,
        iconName: "wifi",
        referenceCellSize: 100,
      },
    },
  },
  visualOrder: ["buttonBox", "button-1"],
  goodLockOrder: ["buttonBox", "button-1"],
};

const workingImage = { uri: "file:///working-2048.png", width: 2048, height: 1536 };
const savedTransform = { scale: 1.25, x: -40, y: 24 };

function seedStore() {
  useQuickPanelStore.setState({
    ...createInitialQuickPanelStateData(),
    activePreset: combinedPreset,
    image: workingImage,
    lastExportedAdvancedTarget: "controls",
    selectedAdvancedTarget: "combined",
    step: "adjustBackground",
    transform: savedTransform,
  });
}

describe("export progress and recovery integration", () => {
  const originalRequestAnimationFrame = globalThis.requestAnimationFrame;

  beforeEach(() => {
    jest.clearAllMocks();
    capturedSurfaceProps.length = 0;
    seedStore();
    mockPrefetch.mockResolvedValue(true);
    mockCleanupCapturedExports.mockResolvedValue(undefined);
    mockCapturePanelExport.mockImplementation(
      async (_ref: unknown, panel: { fileName: string; id: string; label: string }) => ({
        fileName: panel.fileName,
        id: panel.id,
        label: panel.label,
        previewUri: `file:///cache/${panel.fileName}`,
        uri: `file:///cache/${panel.fileName}`,
      }),
    );
    mockSaveCapturedExports.mockImplementation(
      async (
        files: Array<{ id: string }>,
        options?: { onSaved?: (count: number) => void },
      ) => {
        files.forEach((_, index) => options?.onSaved?.(index + 1));
      },
    );
    globalThis.requestAnimationFrame = jest.fn((callback: FrameRequestCallback) => {
      callback(16);
      return 1;
    });
  });

  afterEach(async () => {
    globalThis.requestAnimationFrame = originalRequestAnimationFrame;
    await act(async () => {
      await i18n.changeLanguage("en");
    });
  });

  it("exports with identical working-image inputs from Image and Identifiers tabs and blocks Back during F5", async () => {
    const backListeners: Array<() => boolean> = [];
    const backSpy = jest.spyOn(BackHandler, "addEventListener").mockImplementation(
      (_event, handler) => {
        backListeners.push(handler as () => boolean);
        return { remove: jest.fn() };
      },
    );

    mockCapturePanelExport
      .mockResolvedValueOnce({
        fileName: "01-control-button-box.png",
        id: "buttonBox",
        label: "Button box",
        previewUri: "file:///cache/01-control-button-box.png",
        uri: "file:///cache/01-control-button-box.png",
      })
      .mockRejectedValueOnce(new Error("simulated capture failure"))
      .mockResolvedValueOnce({
        fileName: "01-control-button-box.png",
        id: "buttonBox",
        label: "Button box",
        previewUri: "file:///cache/01-control-button-box.png",
        uri: "file:///cache/01-control-button-box.png",
      })
      .mockResolvedValueOnce({
        fileName: "02-button-wi-fi.png",
        id: "button-1",
        label: "Wi-Fi",
        previewUri: "file:///cache/02-button-wi-fi.png",
        uri: "file:///cache/02-button-wi-fi.png",
      });

    await render(<CustomizeScreen />);
    // Run 1 from Image tab fails on 2nd panel -> F6
    await fireEvent.press(screen.getByText("Export PNGs"));
    await screen.findByTestId("export-progress-overlay");
    expect(screen.getByTestId("export-progress-phase").props.children).toBe("Creating images");
    expect(screen.getByTestId("export-progress-count").props.children).toBe("0 of 2");
    expect(backListeners.some((fn) => fn() === true)).toBe(true);

    const run1ButtonBoxProps = capturedSurfaceProps[0];
    await act(() => screen.getByTestId("export-image-ready-buttonBox").props.onSignal());
    await screen.findByTestId("mock-export-surface-button-1");
    expect(screen.getByTestId("export-progress-count").props.children).toBe("1 of 2");

    await act(() => screen.getByTestId("export-image-ready-button-1").props.onSignal());
    await act(() => screen.getByTestId("export-identifier-ready-button-1").props.onSignal());

    await screen.findByTestId("export-failure-dialog");
    expect(screen.getByText("Export interrupted")).toBeTruthy();
    expect(screen.getByText("No images were saved. Your edits are safe.")).toBeTruthy();
    expect(mockSaveCapturedExports).not.toHaveBeenCalled();
    expect(useQuickPanelStore.getState().transform).toEqual(savedTransform);
    expect(useQuickPanelStore.getState().lastExportedAdvancedTarget).toBe("controls");

    // Close F6, switch to Identifiers tab, and export immediately with identical inputs
    await fireEvent.press(screen.getByText("Close"));
    await fireEvent.press(screen.getByTestId("button-adjustment-identifier-tab"));
    await fireEvent.press(screen.getByText("Export PNGs"));
    await screen.findByTestId("mock-export-surface-buttonBox");

    const run2ButtonBoxProps = capturedSurfaceProps[2];
    expect(run2ButtonBoxProps.image).toEqual(run1ButtonBoxProps.image);
    expect(run2ButtonBoxProps.transform).toEqual(run1ButtonBoxProps.transform);
    expect(run2ButtonBoxProps.buttonPanelOpacity).toBe(run1ButtonBoxProps.buttonPanelOpacity);
    expect(run2ButtonBoxProps.identifierPositions).toEqual(run1ButtonBoxProps.identifierPositions);
    expect(run2ButtonBoxProps.buttonIdentifierAppearance).toEqual(
      run1ButtonBoxProps.buttonIdentifierAppearance,
    );
    expect(run2ButtonBoxProps.buttonIdentifierContentMode).toBe(
      run1ButtonBoxProps.buttonIdentifierContentMode,
    );

    await act(() => screen.getByTestId("export-image-ready-buttonBox").props.onSignal());
    await screen.findByTestId("mock-export-surface-button-1");
    await act(() => screen.getByTestId("export-image-ready-button-1").props.onSignal());
    await act(() => screen.getByTestId("export-identifier-ready-button-1").props.onSignal());

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/result"));
    expect(useQuickPanelStore.getState().lastExportedAdvancedTarget).toBe("combined");
    backSpy.mockRestore();
  });

  it("retries from F7 partial Gallery failure with duplicate-tap lock and succeeds", async () => {
    mockSaveCapturedExports
      .mockImplementationOnce(async (_files, options?: { onSaved?: (count: number) => void }) => {
        options?.onSaved?.(1);
        throw new ExportStageError("galleryPartialWrite", "Gallery interrupted", {
          savedCount: 1,
          totalCount: 2,
        });
      })
      .mockImplementationOnce(
        async (
          files: Array<{ id: string }>,
          options?: { onSaved?: (count: number) => void },
        ) => {
          files.forEach((_, index) => options?.onSaved?.(index + 1));
        },
      );

    await render(<CustomizeScreen />);
    await fireEvent.press(screen.getByText("Export PNGs"));
    await screen.findByTestId("mock-export-surface-buttonBox");
    await act(() => screen.getByTestId("export-image-ready-buttonBox").props.onSignal());
    await screen.findByTestId("mock-export-surface-button-1");
    await act(() => screen.getByTestId("export-image-ready-button-1").props.onSignal());
    await act(() => screen.getByTestId("export-identifier-ready-button-1").props.onSignal());

    await screen.findByTestId("export-failure-dialog");
    expect(screen.getByText("Couldn’t save images")).toBeTruthy();
    expect(
      screen.getByText("Some images may already be in your gallery. Check before trying again."),
    ).toBeTruthy();
    expect(mockReplace).not.toHaveBeenCalled();

    // Tap Try again twice rapidly — only one fresh run should start
    const retryButton = screen.getByText("Try again");
    await fireEvent.press(retryButton);
    expect(screen.queryByTestId("export-failure-dialog")).toBeNull();
    await screen.findByTestId("mock-export-surface-buttonBox");
    await act(() => screen.getByTestId("export-image-ready-buttonBox").props.onSignal());
    await screen.findByTestId("mock-export-surface-button-1");
    await act(() => screen.getByTestId("export-image-ready-button-1").props.onSignal());
    await act(() => screen.getByTestId("export-identifier-ready-button-1").props.onSignal());

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/result"));
    expect(mockSaveCapturedExports).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["en", 320],
    ["zh", 390],
    ["es", 600],
  ] as const)("renders localized F5 progress cleanly in %s at %ddp width", async (locale, width) => {
    await i18n.changeLanguage(locale);
    const dimSpy = jest.spyOn(Dimensions, "get").mockReturnValue({
      fontScale: 1,
      height: 844,
      scale: 2,
      width,
    });
    useQuickPanelStore.setState({
      exportProgress: { completed: 1, phase: "saving", total: 2 },
      isExporting: true,
    });

    await render(<CustomizeScreen />);
    expect(screen.getByTestId("export-progress-overlay")).toBeTruthy();
    expect(screen.getByText(i18n.t("export.progressTitle"))).toBeTruthy();
    expect(screen.getByText(i18n.t("export.savingToGallery"))).toBeTruthy();
    expect(screen.getByText(i18n.t("export.progressCount", { completed: 1, total: 2 }))).toBeTruthy();
    expect(screen.getByText(i18n.t("export.keepAppOpen"))).toBeTruthy();
    dimSpy.mockRestore();
  });

  it("keeps dynamic pointerEvents/accessibility wrappers non-collapsable across export completion", async () => {
    await render(<CustomizeScreen />);

    const assertNonCollapsable = (expectedPointerEvents: "auto" | "none") => {
      for (const testId of [
        "customize-content-shell",
        "customize-header-gate",
        "customize-middle-area",
      ]) {
        const node = screen.getByTestId(testId, { includeHiddenElements: true });
        expect(node.props.collapsable).toBe(false);
        expect(node.props.pointerEvents).toBe(expectedPointerEvents);
      }
    };

    assertNonCollapsable("auto");

    await fireEvent.press(screen.getByText("Export PNGs"));
    const overlay = await screen.findByTestId("export-progress-overlay");
    expect(overlay.props.collapsable).toBe(false);
    assertNonCollapsable("none");

    await act(() => screen.getByTestId("export-image-ready-buttonBox").props.onSignal());
    await screen.findByTestId("mock-export-surface-button-1");
    await act(() => screen.getByTestId("export-image-ready-button-1").props.onSignal());
    await act(() => screen.getByTestId("export-identifier-ready-button-1").props.onSignal());

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/result"));
    assertNonCollapsable("auto");
    expect(screen.queryByTestId("export-progress-overlay")).toBeNull();
  });
});
