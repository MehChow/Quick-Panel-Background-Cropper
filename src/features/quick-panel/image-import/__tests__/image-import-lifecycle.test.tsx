import { act, renderHook } from "@testing-library/react-native";
import { useCustomizeScreen } from "@/features/quick-panel/customize/hooks/useCustomizeScreen";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import { createInitialQuickPanelStateData } from "@/features/quick-panel/store/quick-panel-defaults";

const mockPick = jest.fn();
const mockDelete = jest.fn();
jest.mock("@/features/quick-panel/image-import/pick-image-from-library", () => ({ pickImageFromLibrary: () => mockPick() }));
jest.mock("@/features/quick-panel/cache/cache-files", () => ({ deleteOwnedCacheUris: (...args: unknown[]) => mockDelete(...args) }));
const image = { uri: "file:///cache/new.jpg", width: 2048, height: 3072, ownedCacheUris: ["file:///cache/new.jpg"] };
const oldImage = { ...image, uri: "file:///cache/old.jpg", ownedCacheUris: ["file:///cache/old.jpg"] };

describe("image import lifecycle", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useQuickPanelStore.setState(createInitialQuickPanelStateData());
    useQuickPanelStore.getState().setImage(oldImage);
  });

  it("locks before opening the picker and installs the prepared image once", async () => {
    let resolve!: (value: typeof image) => void;
    mockPick.mockReturnValue(new Promise((done) => { resolve = done; }));
    const hook = await renderHook(() => useCustomizeScreen());
    let pending!: Promise<void>;
    await act(() => { pending = hook.result.current.pickImage(); void hook.result.current.pickImage(); });
    expect(mockPick).toHaveBeenCalledTimes(1);
    expect(useQuickPanelStore.getState().isProcessingImage).toBe(true);
    await act(async () => { resolve(image); await pending; });
    expect(useQuickPanelStore.getState().image).toEqual(image);
    expect(useQuickPanelStore.getState().step).toBe("adjustBackground");
    expect(useQuickPanelStore.getState().isProcessingImage).toBe(false);
  });

  it("preserves the previous image and transform when cancelled", async () => {
    const transform = useQuickPanelStore.getState().transform;
    mockPick.mockResolvedValue(null);
    const hook = await renderHook(() => useCustomizeScreen());
    await act(async () => hook.result.current.pickImage());
    expect(useQuickPanelStore.getState()).toMatchObject({ image: oldImage, transform, isProcessingImage: false });
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("preserves the old image on failure and allows retry", async () => {
    mockPick.mockRejectedValueOnce(new Error("errors.unableToProcessImage")).mockResolvedValueOnce(image);
    const hook = await renderHook(() => useCustomizeScreen());
    await act(async () => hook.result.current.pickImage());
    expect(useQuickPanelStore.getState()).toMatchObject({ image: oldImage, errorKey: "errors.unableToProcessImage", isProcessingImage: false });
    await act(async () => hook.result.current.pickImage());
    expect(useQuickPanelStore.getState()).toMatchObject({ image, errorKey: null });
  });

  it.each(["errors.unableToOpenImagePicker", "errors.imagePickerRestartRequired", "out of memory"])(
    "keeps the exact prior edit when replacement fails with %s", async (message) => {
      const transform = { x: -42, y: -84, scale: 2 };
      useQuickPanelStore.setState({ transform });
      mockPick.mockRejectedValueOnce(new Error(message));
      const hook = await renderHook(() => useCustomizeScreen());
      await act(async () => hook.result.current.pickImage());
      const state = useQuickPanelStore.getState();
      expect(state.image).toBe(oldImage);
      expect(state.transform).toBe(transform);
      expect(state.errorKey).toBe(message === "out of memory" ? "errors.unableToProcessImage" : message);
      expect(mockDelete).not.toHaveBeenCalled();
    },
  );

  it("releases only abandoned URIs when a later selection owns the same file", async () => {
    let resolve!: (value: typeof image) => void;
    mockPick.mockReturnValueOnce(new Promise((done) => { resolve = done; }));
    const hook = await renderHook(() => useCustomizeScreen());
    let pending!: Promise<void>;
    await act(() => { pending = hook.result.current.pickImage(); });
    await act(() => useQuickPanelStore.setState({ isProcessingImage: false, image }));
    await act(async () => {
      resolve({ ...image, ownedCacheUris: [...image.ownedCacheUris, "file:///cache/abandoned.png"] });
      await pending;
    });
    expect(mockDelete).toHaveBeenCalledWith(["file:///cache/abandoned.png"], expect.any(Object));
    expect(useQuickPanelStore.getState().image).toBe(image);
  });

  it("cleans a late result after unmount without installing it or clearing a newer import", async () => {
    let resolve!: (value: typeof image) => void;
    mockPick.mockReturnValue(new Promise((done) => { resolve = done; }));
    const hook = await renderHook(() => useCustomizeScreen());
    let pending!: Promise<void>;
    await act(() => { pending = hook.result.current.pickImage(); });
    await hook.unmount();
    expect(useQuickPanelStore.getState().isProcessingImage).toBe(false);
    useQuickPanelStore.getState().startImageProcessing();
    await act(async () => { resolve(image); await pending; });
    expect(useQuickPanelStore.getState().image).toEqual(oldImage);
    expect(useQuickPanelStore.getState().isProcessingImage).toBe(true);
    expect(mockDelete).toHaveBeenCalledWith(image.ownedCacheUris, expect.any(Object));
  });

  it("dismisses an import error through the store action without losing the current edit", async () => {
    const transform = { x: -12, y: 24, scale: 1.5 };
    useQuickPanelStore.setState({ transform });
    mockPick.mockRejectedValueOnce(new Error("errors.unableToOpenImagePicker"));
    const hook = await renderHook(() => useCustomizeScreen());
    await act(async () => hook.result.current.pickImage());
    expect(useQuickPanelStore.getState().errorKey).toBe("errors.unableToOpenImagePicker");

    await act(() => hook.result.current.dismissImportError());
    expect(useQuickPanelStore.getState()).toMatchObject({
      image: oldImage,
      transform,
      errorKey: null,
    });
  });
});
