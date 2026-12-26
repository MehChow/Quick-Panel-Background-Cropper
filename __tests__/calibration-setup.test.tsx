import { act, renderHook } from "@testing-library/react-native";
import { calibrationStep, calibrationSteps, phaseOrder } from "@/features/quick-panel/calibration/advanced/advanced-steps";
import { useCombinedCalibrationScreen } from "@/features/quick-panel/calibration/advanced/combined/hooks/useCombinedCalibrationScreen";
import { useAdvancedCalibrationScreen } from "@/features/quick-panel/calibration/advanced/hooks/useAdvancedCalibrationScreen";
import { cropHandle, dragCrop } from "@/features/quick-panel/calibration/advanced/outer-gesture";
import { validOuterRect } from "@/features/quick-panel/calibration/shared/calibration-rect";
import { createInitialQuickPanelStateData } from "@/features/quick-panel/store/quick-panel-defaults";
import { useQuickPanelStore as store } from "@/features/quick-panel/store/quick-panel-store";
import { reusedThreeTargetCalibrations as saved } from "../test-fixtures/qpbc-baseline-fixtures";

const mockPick = jest.fn();
const mockDelete = jest.fn();
const mockBack = jest.fn();
jest.mock("expo-router", () => ({ useRouter: () => ({ back: mockBack }) }));
jest.mock("@/features/quick-panel/image-import/pick-image-from-library", () => ({ pickImageFromLibrary: () => mockPick() }));
jest.mock("@/features/quick-panel/cache/cache-files", () => ({ deleteOwnedCacheUris: (...args: unknown[]) => mockDelete(...args) }));

const image = { uri: "file:///first", width: 1000, height: 2000, ownedCacheUris: ["first", "shared"] };
const replacement = { ...image, uri: "file:///second", ownedCacheUris: ["second", "shared"] };
const crop = { x: 50, y: 200, width: 900, height: 1500, radius: 0 };
const layouts = {
  advancedCalibration: saved.advancedControls, advancedButtonsCalibration: saved.advancedButtons,
  advancedCombinedCalibration: saved.advancedCombined,
};

beforeEach(() => {
  jest.clearAllMocks();
  mockPick.mockResolvedValue(image);
  store.setState(createInitialQuickPanelStateData());
});

it("resolves edges in screen points and clamps deltas in full working pixels", () => {
  expect(cropHandle(crop, 0.2, 10, 40)).toBe("topLeft");
  expect(cropHandle(crop, 0.2, 100, 40)).toBe("top");
  expect(cropHandle(crop, 0.2, 100, 220)).toBeNull();
  expect(dragCrop(crop, image, null, 0.2, 30, 12)).toMatchObject({ x: 100, y: 260 });
  expect(dragCrop(crop, image, "topLeft", 0.2, 20, -100)).toMatchObject({ x: 150, y: 0, width: 800, height: 1700 });
  for (const invalid of [{ x: -1 }, { y: NaN }, { width: Infinity }, { width: 951 }, { height: 1801 }, { height: 0 }]) {
    expect(validOuterRect({ ...crop, ...invalid }, image)).toBe(false);
  }
});

for (const target of ["controls", "buttons", "combined"] as const) {
  const useController = target === "combined" ? useCombinedCalibrationScreen : useAdvancedCalibrationScreen;
  const first = target === "combined" ? "controlSelection" : "panelSelection";

  it(`numbers every ${target} step consecutively, sharing alignment across panels`, () => {
    const expected = ["import", "outer", ...(target === "combined" ? ["controls", "buttons"] : [target]), "grid", "alignment", "confirm"];
    expect(calibrationSteps(target)).toEqual(expected);
    const phases = phaseOrder(target, ["buttonBox", "button-1"]);
    const steps = phases.map((phase) => calibrationStep(target, phase, true));
    expect([calibrationStep(target, "outer", false), ...new Set(steps)]).toEqual(expected);
    expect(steps.filter((step) => step === "alignment")).toHaveLength(2);
  });

  it(`commits a single valid ${target} crop before Next, preserves it on Back and rejects stale gestures`, async () => {
    store.getState().selectAdvancedTarget(target);
    const { result } = await renderHook(() => useController());
    await act(() => result.current.goForward());
    expect(result.current.phase).toBe("outer");
    await act(async () => result.current.importScreenshot());
    await act(() => {
      result.current.beginCrop(2);
      result.current.commitCrop(1, crop);
      result.current.goForward();
    });
    expect(result.current.phase).toBe("outer");
    expect(result.current.isCropping).toBe(true);
    await act(() => {
      result.current.commitCrop(2, crop);
      result.current.goForward();
    });
    expect(result.current.phase).toBe(first);
    await act(() => result.current.goBack());
    await act(() => result.current.commitCrop(2, { ...crop, x: 10 }));
    expect(result.current.advancedDraft?.outerRect).toEqual(crop);
    await act(() => {
      const state = store.getState();
      const change = target === "combined" ? state.setCombinedOuterRect : state.setAdvancedOuterRect;
      change({ ...crop, width: image.width });
      result.current.goForward();
    });
    expect(result.current.phase).toBe("outer");
    expect(result.current.error).toBeTruthy();
  });

  it(`keeps ${target} drafts on cancel and failure, releases only superseded URIs and abandons without saving`, async () => {
    store.setState(layouts);
    store.getState().selectAdvancedTarget(target);
    store.getState().goToAdvancedCalibration();
    const { result } = await renderHook(() => useController());
    await act(async () => result.current.importScreenshot());
    const previous = result.current.advancedDraft;
    mockPick.mockResolvedValueOnce(null).mockRejectedValueOnce(new Error("decode")).mockResolvedValueOnce(replacement);
    await act(async () => result.current.importScreenshot());
    expect(result.current.advancedDraft).toBe(previous);
    await act(async () => result.current.importScreenshot());
    expect(result.current.errorKey).toBe("errors.unableToProcessImage");
    expect(result.current.advancedDraft).toBe(previous);
    expect(mockDelete).not.toHaveBeenCalled();
    await act(async () => result.current.importScreenshot());
    expect(result.current.advancedDraft?.screenshot).toEqual(replacement);
    expect(mockDelete).toHaveBeenCalledWith(["first"], expect.anything());
    await act(() => result.current.goForward());
    await act(() => result.current.requestLeaveCalibration());
    expect(result.current.isLeaveDialogOpen).toBe(true);
    await act(() => result.current.closeLeaveDialog());
    expect(result.current.phase).toBe(first);
    await act(() => result.current.requestLeaveCalibration());
    await act(() => result.current.leaveCalibration());
    expect(mockBack).toHaveBeenCalledTimes(1);
    expect(store.getState()).toMatchObject({ ...layouts, step: "imageSelection", selectedAdvancedTarget: target,
      advancedDraft: null, advancedButtonsDraft: null, advancedCombinedDraft: null });
  });
}

it("rejects a late screenshot after Back before the route unmounts", async () => {
  store.getState().selectAdvancedTarget("controls");
  const { result } = await renderHook(() => useAdvancedCalibrationScreen());
  let finish!: (value: typeof image) => void;
  mockPick.mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }));
  let pending!: Promise<void>;
  await act(() => { pending = result.current.importScreenshot(); });
  await act(() => result.current.requestLeaveCalibration());
  await act(async () => { finish(image); await pending; });
  expect(store.getState().advancedDraft).toBeNull();
  expect(mockDelete).toHaveBeenCalledWith(image.ownedCacheUris, expect.anything());
});

it("does not overwrite a new target or release its picker lock after switching mid-import", async () => {
  store.getState().selectAdvancedTarget("controls");
  const { result } = await renderHook(() => useAdvancedCalibrationScreen());
  let finishFirst!: (value: typeof image) => void;
  let finishSecond!: (value: typeof image) => void;
  mockPick.mockReturnValueOnce(new Promise((resolve) => { finishFirst = resolve; }))
    .mockReturnValueOnce(new Promise((resolve) => { finishSecond = resolve; }));
  let first!: Promise<void>;
  let second!: Promise<void>;
  await act(() => { first = result.current.importScreenshot(); });
  await act(() => { store.getState().selectAdvancedTarget("buttons"); });
  await act(() => { second = result.current.importScreenshot(); });
  await act(async () => { finishFirst({ ...image, ownedCacheUris: ["first"] }); await first; });
  expect(store.getState()).toMatchObject({ isProcessingImage: true, advancedDraft: null, advancedButtonsDraft: null });
  await act(async () => { finishSecond(replacement); await second; });
  expect(store.getState().advancedButtonsDraft?.screenshot).toEqual(replacement);
  expect(store.getState().isProcessingImage).toBe(false);
});

it("ignores duplicate replacement and Next until a cancelled picker settles", async () => {
  store.getState().selectAdvancedTarget("combined");
  const { result } = await renderHook(() => useCombinedCalibrationScreen());
  await act(async () => result.current.importScreenshot());
  const before = result.current.advancedDraft;
  let cancel!: (value: null) => void;
  mockPick.mockReturnValueOnce(new Promise((resolve) => { cancel = resolve; }));
  let pending!: Promise<void>;
  await act(() => {
    pending = result.current.importScreenshot();
    void result.current.importScreenshot();
    result.current.goForward();
  });
  expect(mockPick).toHaveBeenCalledTimes(2);
  expect(result.current.advancedDraft).toBe(before);
  expect(result.current.phase).toBe("outer");
  await act(async () => { cancel(null); await pending; });
  expect(result.current.advancedDraft).toBe(before);
  await act(() => result.current.goForward());
  expect(result.current.phase).toBe("controlSelection");
});
