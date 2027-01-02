import { ExportSurfaceHost } from "@/features/quick-panel/customize/components/ExportSurfaceHost";
import { ProgressFill } from "@/components/ui/ProgressFill";
import {
  useSequentialExport,
  type SequentialExportState,
} from "@/features/quick-panel/customize/hooks/useSequentialExport";
import { ExportStageError } from "@/features/quick-panel/model/export-status";
import type { QuickPanelPreset } from "@/features/quick-panel/model/types";
import { createInitialQuickPanelStateData } from "@/features/quick-panel/store/quick-panel-defaults";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Pressable, Text, View } from "react-native";

const mockCapturePanelExport = jest.fn();
const mockCleanupCapturedExports = jest.fn();
const mockPrefetch = jest.fn();
const mockReplace = jest.fn();
const mockSaveCapturedExports = jest.fn();
let mockController: SequentialExportState | null = null;

jest.mock("expo-router", () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

jest.mock("expo-image", () => ({
  Image: { prefetch: (...args: unknown[]) => mockPrefetch(...args) },
}));

jest.mock("@/features/quick-panel/shared/export-files", () => ({
  capturePanelExport: (...args: unknown[]) => mockCapturePanelExport(...args),
  cleanupCapturedExports: (...args: unknown[]) =>
    mockCleanupCapturedExports(...args),
  saveCapturedExports: (...args: unknown[]) => mockSaveCapturedExports(...args),
}));

jest.mock("@/features/quick-panel/customize/schedule-export-work", () => ({
  scheduleExportWork: (work: () => void) => {
    work();
    return { cancel: jest.fn() };
  },
}));

jest.mock("@/features/quick-panel/customize/components/ExportSurface", () => {
  const React = jest.requireActual("react");
  const { View: MockView } = jest.requireActual("react-native");
  return {
    ExportSurface: (props: {
    onIdentifierPositionReady: () => void;
    onImageLoad: () => void;
    panel: { id: string };
    }) => React.createElement(
      MockView,
      null,
      React.createElement(MockView, {
        onSignal: props.onImageLoad,
        testID: `image-ready-${props.panel.id}`,
      }),
      React.createElement(MockView, {
        onSignal: props.onIdentifierPositionReady,
        testID: `identifier-ready-${props.panel.id}`,
      }),
    ),
  };
});

const buttonsPreset = {
  id: "sequential-buttons",
  label: "Sequential Buttons",
  width: 300,
  height: 300,
  customizationArea: { x: 0, y: 0, width: 300, height: 300, radius: 0 },
  panels: {
    "button-1": {
      id: "button-1",
      label: "Wi-Fi",
      fileName: "01-wi-fi.png",
      family: "button",
      rect: { x: 0, y: 0, width: 200, height: 100, radius: 0 },
      buttonIdentifier: {
        columnSpan: 2,
        rowSpan: 1,
        iconName: "wifi",
        referenceCellSize: 100,
      },
    },
    "button-2": {
      id: "button-2",
      label: "Bluetooth",
      fileName: "02-bluetooth.png",
      family: "button",
      rect: { x: 0, y: 100, width: 100, height: 200, radius: 0 },
      buttonIdentifier: {
        columnSpan: 1,
        rowSpan: 2,
        iconName: "bluetooth",
        referenceCellSize: 100,
      },
    },
    "button-3": {
      id: "button-3",
      label: "Smart View",
      fileName: "03-smart-view.png",
      family: "button",
      rect: { x: 100, y: 100, width: 100, height: 100, radius: 0 },
      buttonIdentifier: {
        columnSpan: 1,
        rowSpan: 1,
        iconName: "scan",
        referenceCellSize: 100,
      },
    },
  },
  visualOrder: ["button-1", "button-2", "button-3"],
  goodLockOrder: ["button-1", "button-2", "button-3"],
} satisfies QuickPanelPreset;

const mixedPreset = {
  id: "sequential-combined",
  label: "Sequential Combined",
  width: 300,
  height: 500,
  customizationArea: { x: 0, y: 0, width: 300, height: 500, radius: 0 },
  panels: {
    buttonBox: {
      id: "buttonBox",
      label: "Button box",
      fileName: "01-control-button-box.png",
      family: "control",
      rect: { x: 0, y: 0, width: 300, height: 100, radius: 0 },
    },
    mediaPlayer: {
      id: "mediaPlayer",
      label: "Media player",
      fileName: "02-control-media-player.png",
      family: "control",
      rect: { x: 0, y: 100, width: 300, height: 100, radius: 0 },
    },
    brightness: {
      id: "brightness",
      label: "Brightness",
      fileName: "03-control-brightness.png",
      family: "control",
      rect: { x: 0, y: 200, width: 300, height: 100, radius: 0 },
    },
    "button-1": {
      id: "button-1",
      label: "Wi-Fi",
      fileName: "04-button-wi-fi.png",
      family: "button",
      rect: { x: 0, y: 300, width: 200, height: 100, radius: 0 },
      buttonIdentifier: {
        columnSpan: 2,
        rowSpan: 1,
        iconName: "wifi",
        referenceCellSize: 100,
      },
    },
    "button-2": {
      id: "button-2",
      label: "Bluetooth",
      fileName: "05-button-bluetooth.png",
      family: "button",
      rect: { x: 0, y: 400, width: 100, height: 100, radius: 0 },
      buttonIdentifier: {
        columnSpan: 1,
        rowSpan: 1,
        iconName: "bluetooth",
        referenceCellSize: 100,
      },
    },
  },
  visualOrder: ["buttonBox", "mediaPlayer", "brightness", "button-1", "button-2"],
  goodLockOrder: ["buttonBox", "mediaPlayer", "brightness", "button-1", "button-2"],
} satisfies QuickPanelPreset;

const image = { height: 1080, uri: "file:///normalized.png", width: 1920 };
const transform = { scale: 1, x: 0, y: 0 };

function SequentialExportHarness({
  preset = buttonsPreset,
  contentMode = "both",
}: {
  preset?: QuickPanelPreset;
  contentMode?: "both" | "icon" | "none";
}) {
  const controller = useSequentialExport({
    image,
    isProcessingImage: false,
    preset,
    buttonIdentifierContentMode: contentMode,
  });
  mockController = controller;

  return (
    <View>
      <ProgressFill reducedMotion fraction={controller.onProgressFilled ? 1 : 0} onFilled={controller.onProgressFilled} />
      <Pressable onPress={controller.startExport}>
        <Text>start</Text>
      </Pressable>
      {controller.activePanel && controller.activeToken ? (
        <ExportSurfaceHost
          activePanel={controller.activePanel}
          activeToken={controller.activeToken}
          buttonPanelOpacity={0.78}
          exportRef={controller.exportRef}
          identifierPositions={{ horizontal: 0.5, vertical: 0.5 }}
          image={image}
          markIdentifierReady={controller.markIdentifierReady}
          markImageReady={controller.markImageReady}
          buttonIdentifierContentMode={contentMode}
          transform={transform}
        />
      ) : null}
    </View>
  );
}

async function signalReady(panelId: string, waitsForIdentifier: boolean) {
  await act(() => screen.getByTestId(`image-ready-${panelId}`).props.onSignal());
  if (waitsForIdentifier) {
    await act(() => screen.getByTestId(`identifier-ready-${panelId}`).props.onSignal());
  }
}

describe("sequential export", () => {
  const originalRequestAnimationFrame = globalThis.requestAnimationFrame;

  beforeEach(() => {
    jest.clearAllMocks();
    mockController = null;
    useQuickPanelStore.setState(createInitialQuickPanelStateData());
    mockPrefetch.mockResolvedValue(true);
    mockCapturePanelExport.mockImplementation(
      async (_ref: unknown, panel: { fileName: string; id: string; label: string }) => ({
        fileName: panel.fileName,
        id: panel.id,
        label: panel.label,
        previewUri: `file:///cache/${panel.fileName}`,
        uri: `file:///cache/${panel.fileName}`,
      }),
    );
    mockCleanupCapturedExports.mockResolvedValue(undefined);
    mockSaveCapturedExports.mockResolvedValue(undefined);
    globalThis.requestAnimationFrame = jest.fn((callback: FrameRequestCallback) => {
      callback(16);
      return 1;
    });
  });

  afterAll(() => {
    globalThis.requestAnimationFrame = originalRequestAnimationFrame;
  });

  it("mounts and captures one panel at a time in Good Lock order", async () => {
    await render(<SequentialExportHarness />);
    await fireEvent.press(screen.getByText("start"));

    await screen.findByTestId("export-surface-button-1");
    expect(screen.queryByTestId("export-surface-button-2")).toBeNull();
    await act(() => screen.getByTestId("image-ready-button-1").props.onSignal());
    expect(mockCapturePanelExport).not.toHaveBeenCalled();
    await act(() => screen.getByTestId("identifier-ready-button-1").props.onSignal());

    await waitFor(() => expect(mockCapturePanelExport).toHaveBeenCalledTimes(1));
    await screen.findByTestId("export-surface-button-2");
    expect(screen.queryByTestId("export-surface-button-1")).toBeNull();
    await signalReady("button-2", false);
    await screen.findByTestId("export-surface-button-3");
    await signalReady("button-3", false);

    await waitFor(() => expect(mockSaveCapturedExports).toHaveBeenCalledTimes(1));
    expect(mockCapturePanelExport.mock.calls.map((call) => call[1].id)).toEqual([
      "button-1",
      "button-2",
      "button-3",
    ]);
    expect(mockSaveCapturedExports.mock.calls[0][0].map(
      (file: { id: string }) => file.id,
    )).toEqual(["button-1", "button-2", "button-3"]);
    expect(mockReplace).toHaveBeenCalledWith("/result");
    expect(useQuickPanelStore.getState().isExporting).toBe(false);
    expect(mockController?.isNavigatingToResult).toBe(true);
    expect(mockController?.progress).toEqual({
      completed: 3,
      phase: "saving",
      total: 3,
    });
    expect(mockController?.onProgressFilled).toBeUndefined();

    // Ignore duplicate export triggers while Result is replacing Customize.
    await fireEvent.press(screen.getByText("start"));
    expect(mockPrefetch).toHaveBeenCalledTimes(1);
  });

  it("ignores stale readiness callbacks from an older token", async () => {
    await render(<SequentialExportHarness />);
    await fireEvent.press(screen.getByText("start"));
    await screen.findByTestId("export-surface-button-1");
    const staleToken = mockController!.activeToken!;
    await signalReady("button-1", true);
    await screen.findByTestId("export-surface-button-2");

    mockController!.markImageReady(staleToken);
    mockController!.markIdentifierReady(staleToken);

    expect(mockCapturePanelExport).toHaveBeenCalledTimes(1);
  });

  it("stores completed exports before navigating and only after media saving succeeds", async () => {
    let resolveSave!: () => void;
    let navigationState: { isExporting: boolean; ids: string[] } | undefined;
    mockSaveCapturedExports.mockReturnValue(new Promise<void>((resolve) => {
      resolveSave = resolve;
    }));
    mockReplace.mockImplementationOnce(() => {
      const state = useQuickPanelStore.getState();
      navigationState = {
        isExporting: state.isExporting,
        ids: state.exports.map((file) => file.id),
      };
    });
    await render(<SequentialExportHarness />);
    await fireEvent.press(screen.getByText("start"));
    await screen.findByTestId("export-surface-button-1");
    await signalReady("button-1", true);
    await screen.findByTestId("export-surface-button-2");
    await signalReady("button-2", false);
    await screen.findByTestId("export-surface-button-3");
    await signalReady("button-3", false);

    await waitFor(() => expect(mockSaveCapturedExports).toHaveBeenCalledTimes(1));
    expect(useQuickPanelStore.getState().isExporting).toBe(true);
    expect(useQuickPanelStore.getState().exports).toEqual([]);
    expect(mockReplace).not.toHaveBeenCalled();
    await act(async () => resolveSave());

    expect(mockReplace).toHaveBeenCalledWith("/result");
    expect(navigationState).toEqual({
      isExporting: false,
      ids: ["button-1", "button-2", "button-3"],
    });
  });

  it("waits for a new horizontal measurement in Icon mode", async () => {
    await render(<SequentialExportHarness contentMode="icon" />);
    await fireEvent.press(screen.getByText("start"));

    await screen.findByTestId("export-surface-button-1");
    await act(() => screen.getByTestId("image-ready-button-1").props.onSignal());
    expect(mockCapturePanelExport).not.toHaveBeenCalled();
    await act(() => screen.getByTestId("identifier-ready-button-1").props.onSignal());

    await waitFor(() => expect(mockCapturePanelExport).toHaveBeenCalledTimes(1));
  });

  it("captures a horizontal Button without identifier readiness in None mode", async () => {
    await render(<SequentialExportHarness contentMode="none" />);
    await fireEvent.press(screen.getByText("start"));

    await screen.findByTestId("export-surface-button-1");
    await act(() => screen.getByTestId("image-ready-button-1").props.onSignal());

    await waitFor(() => expect(mockCapturePanelExport).toHaveBeenCalledTimes(1));
  });

  it("exports immediately after rapid content changes and rejects stale content-mode tokens", async () => {
    const view = await render(<SequentialExportHarness contentMode="both" />);
    await view.rerender(<SequentialExportHarness contentMode="none" />);
    await view.rerender(<SequentialExportHarness contentMode="icon" />);

    await fireEvent.press(screen.getByText("start"));
    await screen.findByTestId("export-surface-button-1");
    expect(mockController?.activeToken?.contentMode).toBe("icon");

    const mismatchedToken = {
      ...mockController!.activeToken!,
      contentMode: "both" as const,
    };
    await act(() => {
      mockController!.markImageReady(mockController!.activeToken!);
      mockController!.markIdentifierReady(mismatchedToken);
    });
    expect(mockCapturePanelExport).not.toHaveBeenCalled();

    await act(() => mockController!.markIdentifierReady(mockController!.activeToken!));
    await waitFor(() => expect(mockCapturePanelExport).toHaveBeenCalledTimes(1));
  });

  it("continues with the surface when prefetch fails", async () => {
    mockPrefetch.mockRejectedValue(new Error("prefetch failed"));
    await render(<SequentialExportHarness />);

    await fireEvent.press(screen.getByText("start"));

    await screen.findByTestId("export-surface-button-1");
    expect(useQuickPanelStore.getState().isExporting).toBe(true);
  });

  it("stops and avoids media save or navigation after capture failure", async () => {
    mockCapturePanelExport.mockRejectedValue(new Error("capture failed"));
    await render(<SequentialExportHarness />);
    await fireEvent.press(screen.getByText("start"));
    await screen.findByTestId("export-surface-button-1");

    await signalReady("button-1", true);

    await waitFor(() => expect(useQuickPanelStore.getState().isExporting).toBe(false));
    expect(mockController?.isNavigatingToResult).toBe(false);
    expect(mockController?.progress).toBeNull();
    expect(mockCleanupCapturedExports).toHaveBeenCalledWith([]);
    expect(mockSaveCapturedExports).not.toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
    expect(screen.queryByTestId("export-surface-button-1")).toBeNull();
  });

  it("cleans completed captures and avoids Result after media save failure", async () => {
    mockSaveCapturedExports.mockRejectedValue(new Error("save failed"));
    await render(<SequentialExportHarness />);
    await fireEvent.press(screen.getByText("start"));
    await screen.findByTestId("export-surface-button-1");
    await signalReady("button-1", true);
    await screen.findByTestId("export-surface-button-2");
    await signalReady("button-2", false);
    await screen.findByTestId("export-surface-button-3");
    await signalReady("button-3", false);

    await waitFor(() => expect(mockCleanupCapturedExports).toHaveBeenCalled());
    expect(mockCleanupCapturedExports.mock.calls[0][0]).toHaveLength(3);
    expect(mockReplace).not.toHaveBeenCalled();
    expect(useQuickPanelStore.getState().isExporting).toBe(false);
    expect(mockController?.isNavigatingToResult).toBe(false);
    expect(mockController?.progress).toBeNull();
  });

  it("keeps mixed exports in Controls-first Good Lock order with family names", async () => {
    await render(<SequentialExportHarness preset={mixedPreset} />);
    await fireEvent.press(screen.getByText("start"));

    await screen.findByTestId("export-surface-buttonBox");
    await signalReady("buttonBox", false);
    await screen.findByTestId("export-surface-mediaPlayer");
    await signalReady("mediaPlayer", false);
    await screen.findByTestId("export-surface-brightness");
    await signalReady("brightness", false);
    await screen.findByTestId("export-surface-button-1");
    await signalReady("button-1", true);
    await screen.findByTestId("export-surface-button-2");
    await signalReady("button-2", false);

    await waitFor(() => expect(mockSaveCapturedExports).toHaveBeenCalledTimes(1));
    expect(mockCapturePanelExport.mock.calls.map((call) => call[1].id)).toEqual([
      "buttonBox",
      "mediaPlayer",
      "brightness",
      "button-1",
      "button-2",
    ]);
    expect(mockCapturePanelExport.mock.calls.map((call) => call[1].fileName)).toEqual([
      "01-control-button-box.png",
      "02-control-media-player.png",
      "03-control-brightness.png",
      "04-button-wi-fi.png",
      "05-button-bluetooth.png",
    ]);
    expect(mockSaveCapturedExports.mock.calls[0][0].map(
      (file: { fileName: string }) => file.fileName,
    )).toEqual([
      "01-control-button-box.png",
      "02-control-media-player.png",
      "03-control-brightness.png",
      "04-button-wi-fi.png",
      "05-button-bluetooth.png",
    ]);
  });

  it("cleans completed Controls when the first Button capture fails", async () => {
    mockCapturePanelExport.mockImplementation(
      async (_ref: unknown, panel: { fileName: string; id: string; label: string }) => {
        if (panel.id === "button-1") {
          throw new Error("button capture failed");
        }
        return {
          fileName: panel.fileName,
          id: panel.id,
          label: panel.label,
          previewUri: `file:///cache/${panel.fileName}`,
          uri: `file:///cache/${panel.fileName}`,
        };
      },
    );
    await render(<SequentialExportHarness preset={mixedPreset} />);
    await fireEvent.press(screen.getByText("start"));

    await screen.findByTestId("export-surface-buttonBox");
    await signalReady("buttonBox", false);
    await screen.findByTestId("export-surface-mediaPlayer");
    await signalReady("mediaPlayer", false);
    await screen.findByTestId("export-surface-brightness");
    await signalReady("brightness", false);
    await screen.findByTestId("export-surface-button-1");
    await signalReady("button-1", true);

    await waitFor(() => expect(useQuickPanelStore.getState().isExporting).toBe(false));
    expect(mockCleanupCapturedExports).toHaveBeenCalledWith([
      expect.objectContaining({ id: "buttonBox" }),
      expect.objectContaining({ id: "mediaPlayer" }),
      expect.objectContaining({ id: "brightness" }),
    ]);
    expect(mockSaveCapturedExports).not.toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
    expect(useQuickPanelStore.getState().exports).toEqual([]);
    expect(useQuickPanelStore.getState().exportFailure).toEqual({
      kind: "capture",
      savedCount: 0,
      totalCount: 5,
    });
  });

  it("tracks real progress in store, distinguishes permission denial from partial save, preserves edits and retries cleanly", async () => {
    const savedTransform = { scale: 1.45, x: -32, y: 18 };
    useQuickPanelStore.setState({
      ...createInitialQuickPanelStateData(),
      image,
      lastExportedAdvancedTarget: "controls",
      selectedAdvancedTarget: "buttons",
      step: "adjustBackground",
      transform: savedTransform,
    });

    // Run 1: permission denied during save
    mockSaveCapturedExports.mockRejectedValueOnce(
      new ExportStageError("permissionDenied", "Permission denied", {
        savedCount: 0,
        totalCount: 3,
      }),
    );

    await render(<SequentialExportHarness />);
    await fireEvent.press(screen.getByText("start"));
    await screen.findByTestId("export-surface-button-1");
    expect(useQuickPanelStore.getState().exportProgress).toEqual({
      phase: "capturing",
      completed: 0,
      total: 3,
    });
    await signalReady("button-1", true);
    await screen.findByTestId("export-surface-button-2");
    expect(useQuickPanelStore.getState().exportProgress).toEqual({
      phase: "capturing",
      completed: 1,
      total: 3,
    });
    await signalReady("button-2", false);
    await screen.findByTestId("export-surface-button-3");
    await signalReady("button-3", false);

    await waitFor(() => expect(useQuickPanelStore.getState().isExporting).toBe(false));
    expect(useQuickPanelStore.getState().exportFailure).toEqual({
      kind: "permissionDenied",
      savedCount: 0,
      totalCount: 3,
    });
    expect(useQuickPanelStore.getState().exportProgress).toBeNull();
    expect(useQuickPanelStore.getState().transform).toEqual(savedTransform);
    expect(useQuickPanelStore.getState().lastExportedAdvancedTarget).toBe("controls");
    expect(mockReplace).not.toHaveBeenCalled();

    // Run 2: failure after first Gallery write -> partial save warning
    mockSaveCapturedExports.mockImplementationOnce(
      async (_files: unknown, options?: { onSaved?: (count: number) => void }) => {
        options?.onSaved?.(1);
        throw new ExportStageError("galleryPartialWrite", "Write interrupted", {
          savedCount: 1,
          totalCount: 3,
        });
      },
    );

    await fireEvent.press(screen.getByText("start"));
    await screen.findByTestId("export-surface-button-1");
    await signalReady("button-1", true);
    await screen.findByTestId("export-surface-button-2");
    await signalReady("button-2", false);
    await screen.findByTestId("export-surface-button-3");
    await signalReady("button-3", false);

    await waitFor(() =>
      expect(useQuickPanelStore.getState().exportFailure).toEqual({
        kind: "galleryPartialWrite",
        savedCount: 1,
        totalCount: 3,
      }),
    );
    expect(useQuickPanelStore.getState().lastExportedAdvancedTarget).toBe("controls");
    expect(mockReplace).not.toHaveBeenCalled();

    // Run 3: fresh retry succeeds -> navigates to /result and updates lastExportedAdvancedTarget
    mockSaveCapturedExports.mockImplementationOnce(
      async (
        files: Array<{ id: string }>,
        options?: { onSaved?: (count: number) => void },
      ) => {
        files.forEach((_, index) => options?.onSaved?.(index + 1));
      },
    );

    await fireEvent.press(screen.getByText("start"));
    await screen.findByTestId("export-surface-button-1");
    await signalReady("button-1", true);
    await screen.findByTestId("export-surface-button-2");
    await signalReady("button-2", false);
    await screen.findByTestId("export-surface-button-3");
    await signalReady("button-3", false);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/result"));
    expect(useQuickPanelStore.getState().exportFailure).toBeNull();
    expect(useQuickPanelStore.getState().exportProgress).toBeNull();
    expect(useQuickPanelStore.getState().lastExportedAdvancedTarget).toBe("buttons");
  });
});
