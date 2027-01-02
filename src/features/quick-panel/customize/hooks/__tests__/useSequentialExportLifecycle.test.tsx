import { act, renderHook, waitFor } from "@testing-library/react-native";
import type { ViewInstance } from "react-native";
import { ExportStageError } from "../../../model/export-status";
import type { GeneratedExport, QuickPanelPreset } from "../../../model/types";
import { useSequentialExportLifecycle } from "../useSequentialExportLifecycle";

const mockCapturePanelExport = jest.fn();
const mockCleanupCapturedExports = jest.fn();
const mockPrefetch = jest.fn();
const mockSaveCapturedExports = jest.fn();

jest.mock("expo-image", () => ({
  Image: { prefetch: (...args: unknown[]) => mockPrefetch(...args) },
}));
jest.mock("../../../shared/export-files", () => ({
  capturePanelExport: (...args: unknown[]) => mockCapturePanelExport(...args),
  cleanupCapturedExports: (...args: unknown[]) => mockCleanupCapturedExports(...args),
  saveCapturedExports: (...args: unknown[]) => mockSaveCapturedExports(...args),
}));
jest.mock("../../schedule-export-work", () => ({
  scheduleExportWork: (work: () => void) => {
    work();
    return { cancel: jest.fn() };
  },
}));

const preset: QuickPanelPreset = {
  id: "lifecycle-controls", label: "Controls",
  width: 100, height: 200,
  customizationArea: { x: 0, y: 0, width: 100, height: 200, radius: 0 },
  panels: {
    buttonBox: {
      id: "buttonBox", label: "Button box", fileName: "01-button-box.png",
      family: "control", rect: { x: 0, y: 0, width: 100, height: 100, radius: 0 },
    },
    mediaPlayer: {
      id: "mediaPlayer", label: "Media player", fileName: "02-media-player.png",
      family: "control", rect: { x: 0, y: 100, width: 100, height: 100, radius: 0 },
    },
  },
  goodLockOrder: ["buttonBox", "mediaPlayer"],
  visualOrder: ["buttonBox", "mediaPlayer"],
};
const firstCapture: GeneratedExport = {
  id: "buttonBox", label: "Button box", fileName: "01-button-box.png",
  uri: "file:///cache/01-button-box.png", previewUri: "file:///cache/01-button-box.png",
};
const secondCapture: GeneratedExport = {
  id: "mediaPlayer", label: "Media player", fileName: "02-media-player.png",
  uri: "file:///cache/02-media-player.png", previewUri: "file:///cache/02-media-player.png",
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

async function setup() {
  const onStarted = jest.fn();
  const onProgress = jest.fn();
  const onFinished = jest.fn();
  const onFailed = jest.fn();
  const onCancelled = jest.fn();
  const hook = await renderHook(() => useSequentialExportLifecycle({
    image: { uri: "file:///working.png", width: 1920, height: 1080 },
    isProcessingImage: false, preset, buttonIdentifierContentMode: "none",
    onStarted, onProgress, onFinished, onFailed, onCancelled,
  }));
  hook.result.current.exportRef.current = {} as ViewInstance;
  return { ...hook, onStarted, onProgress, onFinished, onFailed, onCancelled };
}

describe("sequential export lifecycle", () => {
  const originalRequestAnimationFrame = globalThis.requestAnimationFrame;

  beforeEach(() => {
    jest.clearAllMocks();
    mockPrefetch.mockResolvedValue(true);
    mockCleanupCapturedExports.mockResolvedValue(undefined);
    mockSaveCapturedExports.mockImplementation(
      async (
        files: GeneratedExport[],
        options?: { onSaved?: (savedCount: number) => void },
      ) => {
        files.forEach((_, index) => options?.onSaved?.(index + 1));
      },
    );
    globalThis.requestAnimationFrame = jest.fn((callback: FrameRequestCallback) => {
      callback(16);
      return 1;
    });
  });

  afterEach(() => {
    globalThis.requestAnimationFrame = originalRequestAnimationFrame;
  });

  it("keeps one run when start is repeated during prefetch, capture and saving", async () => {
    const prefetch = deferred<boolean>();
    const capture = deferred<GeneratedExport>();
    const save = deferred<void>();
    mockPrefetch.mockReturnValue(prefetch.promise);
    mockCapturePanelExport
      .mockReturnValueOnce(capture.promise)
      .mockResolvedValueOnce(secondCapture);
    mockSaveCapturedExports.mockReturnValue(save.promise);
    const hook = await setup();

    await act(() => {
      hook.result.current.startExport();
      hook.result.current.startExport();
    });
    expect(hook.onStarted).toHaveBeenCalledTimes(1);
    expect(hook.onStarted).toHaveBeenCalledWith({ phase: "capturing", completed: 0, total: 2 });
    expect(mockPrefetch).toHaveBeenCalledTimes(1);
    await act(async () => prefetch.resolve(true));
    const token = hook.result.current.activeToken!;
    await act(() => {
      hook.result.current.markImageReady(token);
      hook.result.current.startExport();
      hook.result.current.markImageReady(token);
    });
    expect(hook.result.current.activeToken).toEqual(token);
    expect(hook.onStarted).toHaveBeenCalledTimes(1);
    expect(mockCapturePanelExport).toHaveBeenCalledTimes(1);

    await act(async () => capture.resolve(firstCapture));
    expect(hook.result.current.activePanel?.id).toBe("mediaPlayer");
    expect(hook.result.current.progress).toEqual({ phase: "capturing", completed: 1, total: 2 });
    expect(mockSaveCapturedExports).not.toHaveBeenCalled();

    await act(() => hook.result.current.markImageReady(hook.result.current.activeToken!));
    await waitFor(() => expect(mockSaveCapturedExports).toHaveBeenCalledTimes(1));
    expect(hook.result.current.progress).toEqual({ phase: "saving", completed: 0, total: 2 });

    await act(() => hook.result.current.startExport());
    expect(hook.onStarted).toHaveBeenCalledTimes(1);
    expect(mockSaveCapturedExports).toHaveBeenCalledTimes(1);

    await act(() => hook.result.current.onProgressFilled!());
    expect(hook.onFinished).not.toHaveBeenCalled();
    await act(async () => save.resolve());
    expect(hook.onFinished).toHaveBeenCalledWith([firstCapture, secondCapture]);
    expect(hook.result.current.progress).toBeNull();
  });

  it("tracks both phases internally and waits for the final fill after fast saves", async () => {
    mockCapturePanelExport
      .mockResolvedValueOnce(firstCapture)
      .mockResolvedValueOnce(secondCapture);
    const hook = await setup();

    await act(() => hook.result.current.startExport());
    await waitFor(() => expect(hook.result.current.activePanel?.id).toBe("buttonBox"));
    await act(() => hook.result.current.markImageReady(hook.result.current.activeToken!));
    await waitFor(() => expect(hook.result.current.activePanel?.id).toBe("mediaPlayer"));
    await act(() => hook.result.current.markImageReady(hook.result.current.activeToken!));
    await waitFor(() => expect(hook.result.current.progress).toEqual({ phase: "saving", completed: 2, total: 2 }));
    expect(hook.onFinished).not.toHaveBeenCalled();
    await act(() => hook.result.current.startExport());
    expect(hook.onStarted).toHaveBeenCalledTimes(1);
    await act(async () => hook.result.current.onProgressFilled!());
    expect(hook.onFinished).toHaveBeenCalledTimes(1);

    expect(hook.onStarted).toHaveBeenCalledWith({ phase: "capturing", completed: 0, total: 2 });
    expect(hook.onProgress.mock.calls.map(([value]) => value)).toEqual([
      { phase: "capturing", completed: 1, total: 2 },
      { phase: "capturing", completed: 2, total: 2 },
      { phase: "saving", completed: 0, total: 2 },
      { phase: "saving", completed: 1, total: 2 },
      { phase: "saving", completed: 2, total: 2 },
    ]);
  });

  it("classifies capture failure structurally without matching error text and avoids Gallery writes", async () => {
    mockCapturePanelExport
      .mockResolvedValueOnce(firstCapture)
      // Deliberately reuse permission wording during capture to verify no text matching is used.
      .mockRejectedValueOnce(new Error("Media library permission is required to save exports."));
    const hook = await setup();

    await act(() => hook.result.current.startExport());
    await waitFor(() => expect(hook.result.current.activePanel?.id).toBe("buttonBox"));
    await act(() => hook.result.current.markImageReady(hook.result.current.activeToken!));
    await waitFor(() => expect(hook.result.current.activePanel?.id).toBe("mediaPlayer"));
    await act(() => hook.result.current.markImageReady(hook.result.current.activeToken!));

    await waitFor(() => expect(hook.onFailed).toHaveBeenCalledTimes(1));
    expect(hook.onFailed).toHaveBeenCalledWith(
      { kind: "capture", savedCount: 0, totalCount: 2 },
      "Media library permission is required to save exports.",
    );
    expect(mockSaveCapturedExports).not.toHaveBeenCalled();
    expect(mockCleanupCapturedExports).toHaveBeenCalledWith([firstCapture]);
    expect(hook.result.current.progress).toBeNull();
  });

  it("distinguishes permissionDenied from galleryPartialWrite after the first write and supports a fresh retry", async () => {
    const permission = deferred<void>();
    mockCapturePanelExport
      .mockResolvedValueOnce(firstCapture)
      .mockResolvedValueOnce(secondCapture)
      .mockResolvedValueOnce(firstCapture)
      .mockResolvedValueOnce(secondCapture)
      .mockResolvedValueOnce(firstCapture)
      .mockResolvedValueOnce(secondCapture);
    mockSaveCapturedExports
      .mockReturnValueOnce(permission.promise)
      .mockImplementationOnce(async (_files, options?: { onSaved?: (count: number) => void }) => {
        options?.onSaved?.(1);
        throw new ExportStageError("galleryPartialWrite", "disk error", {
          savedCount: 1,
          totalCount: 2,
        });
      })
      .mockImplementationOnce(async (files, options?: { onSaved?: (count: number) => void }) => {
        files.forEach((_: unknown, index: number) => options?.onSaved?.(index + 1));
      });
    const hook = await setup();

    // Run 1: permission denied
    await act(() => hook.result.current.startExport());
    await waitFor(() => expect(hook.result.current.activePanel?.id).toBe("buttonBox"));
    const run1Token = hook.result.current.activeToken!;
    await act(() => hook.result.current.markImageReady(run1Token));
    await waitFor(() => expect(hook.result.current.activePanel?.id).toBe("mediaPlayer"));
    await act(() => hook.result.current.markImageReady(hook.result.current.activeToken!));
    await waitFor(() => expect(hook.result.current.onProgressFilled).toBeDefined());
    const lateFill = hook.result.current.onProgressFilled!;
    await act(async () => permission.reject(
      new ExportStageError("permissionDenied", "denied", { savedCount: 0, totalCount: 2 }),
    ));
    await waitFor(() => expect(hook.onFailed).toHaveBeenCalledTimes(1));
    expect(hook.onFailed).toHaveBeenNthCalledWith(
      1,
      { kind: "permissionDenied", savedCount: 0, totalCount: 2 },
      "denied",
    );
    expect(mockCleanupCapturedExports).toHaveBeenNthCalledWith(1, [firstCapture, secondCapture]);

    // Run 2: failure after first Gallery write
    await act(() => hook.result.current.startExport());
    await waitFor(() => expect(hook.result.current.activePanel?.id).toBe("buttonBox"));
    const run2Token = hook.result.current.activeToken!;
    expect(run2Token.runId).toBe(run1Token.runId + 1);
    // Late callback from Run 1 must be ignored.
    await act(() => hook.result.current.markImageReady(run1Token));
    expect(mockCapturePanelExport).toHaveBeenCalledTimes(2);
    await act(() => hook.result.current.markImageReady(run2Token));
    await waitFor(() => expect(hook.result.current.activePanel?.id).toBe("mediaPlayer"));
    await act(() => hook.result.current.markImageReady(hook.result.current.activeToken!));
    await waitFor(() => expect(hook.onFailed).toHaveBeenCalledTimes(2));
    expect(hook.onFailed).toHaveBeenNthCalledWith(
      2,
      { kind: "galleryPartialWrite", savedCount: 1, totalCount: 2 },
      "disk error",
    );

    // Run 3: fresh retry succeeds
    await act(() => hook.result.current.startExport());
    await waitFor(() => expect(hook.result.current.activePanel?.id).toBe("buttonBox"));
    await act(() => hook.result.current.markImageReady(hook.result.current.activeToken!));
    await waitFor(() => expect(hook.result.current.activePanel?.id).toBe("mediaPlayer"));
    await act(() => hook.result.current.markImageReady(hook.result.current.activeToken!));
    await waitFor(() => expect(hook.result.current.onProgressFilled).toBeDefined());
    await act(async () => lateFill());
    expect(hook.onFinished).not.toHaveBeenCalled();
    await act(async () => hook.result.current.onProgressFilled!());
    expect(hook.onFinished).toHaveBeenCalledTimes(1);
    expect(hook.onFinished).toHaveBeenCalledWith([firstCapture, secondCapture]);
  });

  it("ignores a late final fill after unmount and cleans the run", async () => {
    mockCapturePanelExport.mockResolvedValueOnce(firstCapture).mockResolvedValueOnce(secondCapture);
    const hook = await setup();
    await act(async () => hook.result.current.startExport());
    await act(async () => hook.result.current.markImageReady(hook.result.current.activeToken!));
    await act(async () => hook.result.current.markImageReady(hook.result.current.activeToken!));
    const finishFill = hook.result.current.onProgressFilled!;

    await hook.unmount();
    await act(async () => finishFill());
    expect(hook.onCancelled).toHaveBeenCalledTimes(1);
    expect(mockCleanupCapturedExports).toHaveBeenCalledWith([firstCapture, secondCapture]);
    expect(hook.onFinished).not.toHaveBeenCalled();
  });

  it("cleans completed and late captures when an in-flight capture finishes after unmount", async () => {
    const capture = deferred<GeneratedExport>();
    mockCapturePanelExport.mockResolvedValueOnce(firstCapture)
      .mockReturnValueOnce(capture.promise);
    const hook = await setup();
    await act(() => hook.result.current.startExport());
    await waitFor(() => expect(hook.result.current.activePanel?.id).toBe("buttonBox"));
    await act(() => hook.result.current.markImageReady(hook.result.current.activeToken!));
    await waitFor(() => expect(hook.result.current.activePanel?.id).toBe("mediaPlayer"));
    await act(() => hook.result.current.markImageReady(hook.result.current.activeToken!));
    expect(mockCapturePanelExport).toHaveBeenCalledTimes(2);

    await hook.unmount();
    expect(mockCleanupCapturedExports).toHaveBeenCalledWith([firstCapture]);
    expect(hook.onCancelled).toHaveBeenCalledTimes(1);
    await act(async () => capture.resolve(secondCapture));

    expect(mockCleanupCapturedExports.mock.calls).toEqual([
      [[firstCapture]], [[secondCapture]],
    ]);
    expect(mockSaveCapturedExports).not.toHaveBeenCalled();
    expect(hook.onFinished).not.toHaveBeenCalled();
    expect(hook.onFailed).not.toHaveBeenCalled();
  });
});
