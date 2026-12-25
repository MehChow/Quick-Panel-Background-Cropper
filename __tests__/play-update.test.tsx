import { usePlayUpdate } from "@/features/quick-panel/home/play-update/usePlayUpdate";
import { acknowledgeReleaseAnnouncement, activeReleaseAnnouncementId, hasCompletedPlayUpdate } from "@/features/quick-panel/store/storage";
import { act, renderHook, waitFor } from "@testing-library/react-native";

const mockCheck = jest.fn();
const mockStart = jest.fn();
const mockComplete = jest.fn();
let mockListener: ((state: { status: number; bytesDownloaded: number; totalBytes: number }) => void) | undefined;
let mockPathname = "/";

jest.mock("expo-router", () => ({ usePathname: () => mockPathname }));
jest.mock("@/features/quick-panel/home/play-update/play-update-native", () => ({
  playUpdate: {
    check: (...args: unknown[]) => mockCheck(...args),
    start: (...args: unknown[]) => mockStart(...args),
    complete: (...args: unknown[]) => mockComplete(...args),
    addListener: (_: string, listener: typeof mockListener) => {
      mockListener = listener;
      return { remove: () => { mockListener = undefined; } };
    },
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockPathname = "/";
  const store = (globalThis as typeof globalThis & { __mmkvStore: Map<string, string> }).__mmkvStore;
  store.clear();
  acknowledgeReleaseAnnouncement(activeReleaseAnnouncementId);
  mockCheck.mockResolvedValue({ available: true, versionCode: 42, status: 0 });
  mockComplete.mockResolvedValue(true);
});

it("remembers a declined version but offers a newer version", async () => {
  const first = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(first.result.current.showOffer).toBe(true));
  await act(() => first.result.current.decline());
  await first.unmount();
  const second = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(second.result.current.busy).toBe(false));
  expect(second.result.current.showOffer).toBe(false);
  await second.unmount();
  mockCheck.mockResolvedValue({ available: true, versionCode: 43, status: 0 });
  const third = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(third.result.current.showOffer).toBe(true));
});

it("blocks customization while downloading and completes when ready", async () => {
  const { result } = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(result.current.showOffer).toBe(true));
  await act(() => mockListener?.({ status: 2, bytesDownloaded: 50, totalBytes: 100 }));
  expect(result.current.busy).toBe(true);
  expect(result.current.progress).toBe(50);
  await act(() => mockListener?.({ status: 11, bytesDownloaded: 100, totalBytes: 100 }));
  expect(mockComplete).toHaveBeenCalledTimes(1);
});

it("unblocks customization after a download failure", async () => {
  const { result } = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(result.current.showOffer).toBe(true));
  await act(() => mockListener?.({ status: 2, bytesDownloaded: 0, totalBytes: 100 }));
  await act(() => mockListener?.({ status: 5, bytesDownloaded: 0, totalBytes: 100 }));
  expect(result.current.busy).toBe(false);
  expect(result.current.error).toBe(true);
});

it("returns to the offer after cancellation of the Play confirmation", async () => {
  mockStart.mockResolvedValue("declined");
  const first = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(first.result.current.showOffer).toBe(true));
  await act(async () => { await first.result.current.start(); });
  expect(first.result.current.showOffer).toBe(true);
  await act(() => mockListener?.({ status: 6, bytesDownloaded: 0, totalBytes: 0 }));
  expect(first.result.current.showOffer).toBe(true);
  await first.unmount();
  const second = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(second.result.current.showOffer).toBe(true));
});

it("keeps the offer without a spinner while waiting for Play confirmation", async () => {
  let resolveStart: (value: "accepted" | "declined" | "failed") => void = () => {};
  mockStart.mockImplementation(() => new Promise(resolve => { resolveStart = resolve; }));
  const hook = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(hook.result.current.showOffer).toBe(true));
  await act(() => { void hook.result.current.start(); });
  expect(hook.result.current.starting).toBe(true);
  expect(hook.result.current.busy).toBe(false);
  expect(hook.result.current.showDialog).toBe(true);
  expect(hasCompletedPlayUpdate("42")).toBe(false);
  await act(async () => { resolveStart("accepted"); });
  expect(hook.result.current.busy).toBe(true);
  expect(hasCompletedPlayUpdate("41")).toBe(false);
  expect(hasCompletedPlayUpdate("42")).toBe(true);
  expect(hasCompletedPlayUpdate("43")).toBe(true);
});

it("clears the pending success when a failed update is postponed", async () => {
  mockStart.mockResolvedValue("accepted");
  const hook = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(hook.result.current.showOffer).toBe(true));
  await act(async () => { await hook.result.current.start(); });
  await act(() => mockListener?.({ status: 5, bytesDownloaded: 0, totalBytes: 100 }));
  await act(() => hook.result.current.decline());
  expect(hasCompletedPlayUpdate("42")).toBe(false);
});

it("defers a late offer until returning home", async () => {
  let resolveCheck: (value: { available: boolean; versionCode: number; status: number }) => void = () => {};
  mockCheck.mockImplementation(() => new Promise(resolve => { resolveCheck = resolve; }));
  const hook = await renderHook(() => usePlayUpdate());
  mockPathname = "/select-mode";
  await hook.rerender({});
  await act(async () => { resolveCheck({ available: true, versionCode: 42, status: 0 }); });
  expect(hook.result.current.showDialog).toBe(false);
  mockPathname = "/";
  await hook.rerender({});
  expect(hook.result.current.showOffer).toBe(true);
});

it("retries installation when completion fails", async () => {
  mockComplete.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  const hook = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(hook.result.current.showOffer).toBe(true));
  await act(async () => { mockListener?.({ status: 11, bytesDownloaded: 100, totalBytes: 100 }); });
  expect(hook.result.current.error).toBe(true);
  await act(async () => { await hook.result.current.start(); });
  expect(mockComplete).toHaveBeenCalledTimes(2);
  expect(mockStart).not.toHaveBeenCalled();
});

it("restores an active download after reopening", async () => {
  mockCheck.mockResolvedValue({ available: false, versionCode: 42, status: 2 });
  const { result } = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(result.current.busy).toBe(true));
  expect(result.current.showOffer).toBe(false);
});
