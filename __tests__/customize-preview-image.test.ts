import {
  createCustomizePreviewImage,
  getCustomizePreviewResize,
} from "@/features/quick-panel/customize/services/create-customize-preview-image";
import { useCustomizePreviewImage } from "@/features/quick-panel/customize/hooks/useCustomizePreviewImage";
import { renderHook, waitFor } from "@testing-library/react-native";

const mockContext = {
  renderAsync: jest.fn(),
  resize: jest.fn(),
  release: jest.fn(),
};
const mockDelete = jest.fn();
const mockRenderedRelease = jest.fn();
const mockManipulate = jest.fn();
const mockSaveAsync = jest.fn();

jest.mock("expo-image-manipulator", () => ({
  ImageManipulator: {
    manipulate: (...args: unknown[]) => mockManipulate(...args),
  },
  SaveFormat: { PNG: "png" },
}));

jest.mock("expo-file-system", () => ({
  Directory: class {
    uri: string;

    constructor(...parts: Array<string | { uri: string }>) {
      this.uri = parts.map((part) => typeof part === "string" ? part : part.uri).join("/");
    }

    create() {}
  },
  File: class {
    uri: string;

    constructor(uri: string) {
      this.uri = uri;
    }

    delete() {
      mockDelete(this.uri);
    }
  },
  Paths: { cache: { uri: "file:///cache" } },
}));

describe("Customize preview images", () => {
  beforeEach(() => {
    mockContext.renderAsync.mockReset();
    mockContext.resize.mockReset();
    mockContext.release.mockReset();
    mockRenderedRelease.mockReset();
    mockDelete.mockReset();
    mockManipulate.mockReset();
    mockSaveAsync.mockReset();
    mockContext.resize.mockReturnValue(mockContext);
    mockContext.renderAsync.mockResolvedValue({ saveAsync: mockSaveAsync, release: mockRenderedRelease });
    mockManipulate.mockReturnValue(mockContext);
  mockSaveAsync.mockResolvedValue({
    height: 608,
    uri: "file:///cache/preview.png",
      width: 1080,
    });
  });

  it("keeps an extreme aspect ratio preview at least one pixel wide", () => {
    expect(getCustomizePreviewResize(1, 3072)).toEqual({ width: 1, height: 1080 });
  });

  it("releases both native references after encoding the preview", async () => {
    await createCustomizePreviewImage({ uri: "file:///working.jpg", width: 2048, height: 3072 });
    expect(mockContext.release).toHaveBeenCalledTimes(1);
    expect(mockRenderedRelease).toHaveBeenCalledTimes(1);
  });

  it("releases references even when saving the proxy fails", async () => {
    mockSaveAsync.mockRejectedValueOnce(new Error("disk full"));
    await expect(createCustomizePreviewImage({ uri: "file:///working.jpg", width: 2048, height: 3072 })).rejects.toThrow("disk full");
    expect(mockContext.release).toHaveBeenCalledTimes(1);
    expect(mockRenderedRelease).toHaveBeenCalledTimes(1);
  });

  it("reuses images whose long edge is at most 1080", async () => {
    await expect(
      createCustomizePreviewImage({
        uri: "file:///source.png",
        width: 1080,
        height: 720,
        fileName: "source.png",
      }),
    ).resolves.toEqual({ isOwned: false, uri: "file:///source.png" });
    expect(mockManipulate).not.toHaveBeenCalled();
  });

  it("preserves aspect ratio for landscape and portrait previews", () => {
    expect(getCustomizePreviewResize(1920, 1080)).toEqual({
      width: 1080,
      height: 608,
    });
    expect(getCustomizePreviewResize(900, 1600)).toEqual({
      width: 608,
      height: 1080,
    });
    expect(getCustomizePreviewResize(720, 1080)).toBeNull();
  });

  it("creates an owned PNG preview", async () => {
    await expect(
      createCustomizePreviewImage({
        uri: "file:///source.png",
        width: 1920,
        height: 1080,
      }),
    ).resolves.toEqual({ isOwned: true, uri: "file:///cache/preview.png" });
    expect(mockContext.resize).toHaveBeenCalledWith({
      width: 1080,
      height: 608,
    });
    expect(mockSaveAsync).toHaveBeenCalledWith({
      compress: 1,
      format: "png",
    });
  });

  it("falls back to the original URI when preview generation fails", async () => {
    mockContext.renderAsync.mockRejectedValue(new Error("preview failed"));
    const image = {
      uri: "file:///source.png",
      width: 1920,
      height: 1080,
    };
    const hook = await renderHook(() => useCustomizePreviewImage(image));

    await waitFor(() => expect(hook.result.current.isPreparingPreview).toBe(false));
    expect(hook.result.current.previewUri).toBe(image.uri);
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("discards a late proxy even if the replacement reused the same source URI", async () => {
    let finish!: (value: { uri: string }) => void;
    mockSaveAsync.mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }));
    let source = { uri: "file:///source.png", width: 1920, height: 1080 };
    const hook = await renderHook(() => useCustomizePreviewImage(source));
    await waitFor(() => expect(mockSaveAsync).toHaveBeenCalledTimes(1));
    source = { ...source };
    await hook.rerender({});
    await waitFor(() => expect(hook.result.current.previewUri).toBe("file:///cache/preview.png"));
    finish({ uri: "file:///cache/stale.png" });
    await waitFor(() => expect(mockDelete).toHaveBeenCalledWith("file:///cache/stale.png"));
    expect(hook.result.current.previewUri).toBe("file:///cache/preview.png");
    expect(mockDelete).not.toHaveBeenCalledWith("file:///cache/preview.png");
  });

  it("deletes only the owned preview when the hook unmounts", async () => {
    const image = {
      uri: "file:///source.png",
      width: 1920,
      height: 1080,
    };
    const hook = await renderHook(() => useCustomizePreviewImage(image));

    await waitFor(() =>
      expect(hook.result.current.previewUri).toBe("file:///cache/preview.png"),
    );
    await hook.unmount();

    expect(mockDelete).toHaveBeenCalledWith("file:///cache/preview.png");
    expect(mockDelete).not.toHaveBeenCalledWith(image.uri);
  });
});
