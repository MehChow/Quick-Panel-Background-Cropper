import { usePlayUpdate } from "@/features/quick-panel/home/play-update/usePlayUpdate";
import { activeReleaseAnnouncementId } from "@/features/quick-panel/release/ReleaseAnnouncementContent";
import {
  acknowledgeReleaseAnnouncement,
  hasCompletedPlayUpdate,
} from "@/features/quick-panel/store/launch-storage";
import { act, renderHook, waitFor } from "@testing-library/react-native";

const mockCheck = jest.fn();
const mockStart = jest.fn();
const mockComplete = jest.fn();
let mockListener:
  | ((state: { bytesDownloaded: number; status: number; totalBytes: number }) => void)
  | undefined;
let mockPathname = "/";

jest.mock("expo-router", () => ({ usePathname: () => mockPathname }));
jest.mock("@/features/quick-panel/home/play-update/play-update-native", () => ({
  playUpdate: {
    check: (...args: unknown[]) => mockCheck(...args),
    start: (...args: unknown[]) => mockStart(...args),
    complete: (...args: unknown[]) => mockComplete(...args),
    addListener: (_: string, listener: typeof mockListener) => {
      mockListener = listener;
      return {
        remove: () => {
          mockListener = undefined;
        },
      };
    },
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockPathname = "/";
  const store = (
    globalThis as typeof globalThis & { __mmkvStore: Map<string, string> }
  ).__mmkvStore;
  store.clear();
  acknowledgeReleaseAnnouncement(activeReleaseAnnouncementId);
  mockCheck.mockResolvedValue({ available: true, status: 0, versionCode: 42 });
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

  mockCheck.mockResolvedValue({ available: true, status: 0, versionCode: 43 });
  const third = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(third.result.current.showOffer).toBe(true));
});

it("tracks unknown progress, known progress, installing, and automatic restart on completion", async () => {
  const { result } = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(result.current.showOffer).toBe(true));

  // Unknown total bytes keeps progress null while busy
  await act(() => mockListener?.({ bytesDownloaded: 0, status: 2, totalBytes: 0 }));
  expect(result.current.busy).toBe(true);
  expect(result.current.installing).toBe(false);
  expect(result.current.progress).toBeNull();

  // Known progress updates percentage
  await act(() => mockListener?.({ bytesDownloaded: 50, status: 2, totalBytes: 100 }));
  expect(result.current.busy).toBe(true);
  expect(result.current.installing).toBe(false);
  expect(result.current.progress).toBe(50);

  // Installing status sets installing flag while keeping dialog non-dismissible
  await act(() => mockListener?.({ bytesDownloaded: 100, status: 3, totalBytes: 100 }));
  expect(result.current.busy).toBe(true);
  expect(result.current.installing).toBe(true);

  // Downloaded status triggers complete() for automatic restart
  await act(() => mockListener?.({ bytesDownloaded: 100, status: 11, totalBytes: 100 }));
  expect(result.current.busy).toBe(true);
  expect(result.current.installing).toBe(true);
  expect(mockComplete).toHaveBeenCalledTimes(1);
});

it("blocks duplicate start calls while starting or downloading", async () => {
  let resolveStart: (value: "accepted" | "declined" | "failed") => void = () => {};
  mockStart.mockImplementation(
    () =>
      new Promise((resolve) => {
        resolveStart = resolve;
      }),
  );

  const { result } = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(result.current.showOffer).toBe(true));

  await act(() => {
    void result.current.start();
    void result.current.start();
  });
  expect(mockStart).toHaveBeenCalledTimes(1);

  await act(async () => {
    resolveStart("accepted");
  });
  expect(result.current.busy).toBe(true);

  // Live download also blocks duplicate start calls
  await act(async () => {
    await result.current.start();
  });
  expect(mockStart).toHaveBeenCalledTimes(1);
});

it("unblocks customization after a download failure", async () => {
  const { result } = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(result.current.showOffer).toBe(true));
  await act(() => mockListener?.({ bytesDownloaded: 0, status: 2, totalBytes: 100 }));
  await act(() => mockListener?.({ bytesDownloaded: 0, status: 5, totalBytes: 100 }));
  expect(result.current.busy).toBe(false);
  expect(result.current.installing).toBe(false);
  expect(result.current.progress).toBeNull();
  expect(result.current.error).toBe(true);
});

it("returns to the offer after cancellation of the Play confirmation", async () => {
  mockStart.mockResolvedValue("declined");
  const first = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(first.result.current.showOffer).toBe(true));
  await act(async () => {
    await first.result.current.start();
  });
  expect(first.result.current.showOffer).toBe(true);
  await act(() => mockListener?.({ bytesDownloaded: 0, status: 6, totalBytes: 0 }));
  expect(first.result.current.showOffer).toBe(true);
  await first.unmount();

  const second = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(second.result.current.showOffer).toBe(true));
});

it("keeps the offer without a spinner while waiting for Play confirmation", async () => {
  let resolveStart: (value: "accepted" | "declined" | "failed") => void = () => {};
  mockStart.mockImplementation(
    () =>
      new Promise((resolve) => {
        resolveStart = resolve;
      }),
  );
  const hook = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(hook.result.current.showOffer).toBe(true));
  await act(() => {
    void hook.result.current.start();
  });
  expect(hook.result.current.starting).toBe(true);
  expect(hook.result.current.busy).toBe(false);
  expect(hook.result.current.showDialog).toBe(true);
  expect(hasCompletedPlayUpdate("42")).toBe(false);

  await act(async () => {
    resolveStart("accepted");
  });
  expect(hook.result.current.busy).toBe(true);
  expect(hasCompletedPlayUpdate("41")).toBe(false);
  expect(hasCompletedPlayUpdate("42")).toBe(true);
  expect(hasCompletedPlayUpdate("43")).toBe(true);
});

it("clears the pending success when a failed update is postponed", async () => {
  mockStart.mockResolvedValue("accepted");
  const hook = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(hook.result.current.showOffer).toBe(true));
  await act(async () => {
    await hook.result.current.start();
  });
  await act(() => mockListener?.({ bytesDownloaded: 0, status: 5, totalBytes: 100 }));
  await act(() => hook.result.current.decline());
  expect(hasCompletedPlayUpdate("42")).toBe(false);
});

it("defers a late offer until returning home, but blocks editing during active download on other routes", async () => {
  let resolveCheck: (value: { available: boolean; status: number; versionCode: number }) => void =
    () => {};
  mockCheck.mockImplementation(
    () =>
      new Promise((resolve) => {
        resolveCheck = resolve;
      }),
  );
  const hook = await renderHook(() => usePlayUpdate());
  mockPathname = "/select-mode";
  await hook.rerender({});
  await act(async () => {
    resolveCheck({ available: true, status: 0, versionCode: 42 });
  });
  expect(hook.result.current.showDialog).toBe(false);

  // Active download shows blocking dialog even while on another route
  await act(() => mockListener?.({ bytesDownloaded: 25, status: 2, totalBytes: 100 }));
  expect(hook.result.current.showDialog).toBe(true);
  expect(hook.result.current.busy).toBe(true);

  mockPathname = "/";
  await hook.rerender({});
  expect(hook.result.current.showDialog).toBe(true);
});

it("retries installation when completion fails", async () => {
  mockComplete.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  const hook = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(hook.result.current.showOffer).toBe(true));
  await act(async () => {
    mockListener?.({ bytesDownloaded: 100, status: 11, totalBytes: 100 });
  });
  expect(hook.result.current.error).toBe(true);
  expect(hook.result.current.installing).toBe(false);

  await act(async () => {
    await hook.result.current.start();
  });
  expect(mockComplete).toHaveBeenCalledTimes(2);
  expect(mockStart).not.toHaveBeenCalled();
});

it("restores an active download after reopening", async () => {
  mockCheck.mockResolvedValue({ available: false, status: 2, versionCode: 42 });
  const { result } = await renderHook(() => usePlayUpdate());
  await waitFor(() => expect(result.current.busy).toBe(true));
  expect(result.current.showOffer).toBe(false);
});
