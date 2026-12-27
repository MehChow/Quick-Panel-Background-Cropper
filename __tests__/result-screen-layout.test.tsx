import { ExportSuccessPanel } from "@/features/quick-panel/customize/components/ExportSuccessPanel";
import { GoodLockUnavailableDialog } from "@/features/quick-panel/customize/components/GoodLockUnavailableDialog";
import { useGoodLockLink } from "@/features/quick-panel/customize/useGoodLockLink";
import { createAdvancedPreset } from "@/features/quick-panel/calibration/advanced/advanced-geometry";
import { createCombinedPreset } from "@/features/quick-panel/calibration/advanced/combined/combined-preset";
import { ResultScreen } from "@/features/quick-panel/result/ResultScreen";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import { ThemeProvider } from "@/theme";
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react-native";
import { Appearance } from "react-native";
import type { GeneratedExport, PanelId } from "@/features/quick-panel/model/types";

const mockDismissTo = jest.fn();
const mockCleanupCapturedExports = jest.fn();
const mockOpenGoodLock = jest.fn();
const mockOpenGoodLockInSamsungStore = jest.fn();
const mockLogCrashlytics = jest.fn();
const mockRecordCrashlyticsError = jest.fn();

jest.mock("react-i18next", () => {
  const actual = jest.requireActual("react-i18next");
  const en = require("../i18next/locales/en").default.translation;
  const resolve = (key: string) =>
    key.split(".").reduce((node: unknown, part: string) =>
      node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined, en) ?? key;
  return {
    ...actual,
    useTranslation: () => ({
      i18n: { language: "en" },
      t: (key: string) => String(resolve(key)),
    }),
  };
});

jest.mock("expo-router", () => ({
  Redirect: ({ href }: { href: string }) => {
    const React = jest.requireActual("react");
    const { Text } = jest.requireActual("react-native");
    return React.createElement(Text, { testID: "result-redirect" }, href);
  },
  useRouter: () => ({
    dismissTo: mockDismissTo,
  }),
}));

jest.mock("expo-system-ui", () => ({
  setBackgroundColorAsync: () => Promise.resolve(),
}));

jest.mock("expo-status-bar", () => ({ StatusBar: () => null }));

jest.mock("expo-navigation-bar", () => {
  const NavigationBar = () => null;
  NavigationBar.setStyle = jest.fn();
  return { NavigationBar };
});

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ bottom: 16, left: 0, right: 0, top: 32 }),
}));

jest.mock("@/lib/crashlytics", () => ({
  logCrashlytics: (...args: unknown[]) => mockLogCrashlytics(...args),
  recordCrashlyticsError: (...args: unknown[]) => mockRecordCrashlyticsError(...args),
}));

jest.mock("@/features/quick-panel/customize/services/good-lock-link", () => ({
  openGoodLock: (...args: unknown[]) => mockOpenGoodLock(...args),
  openGoodLockInSamsungStore: (...args: unknown[]) => mockOpenGoodLockInSamsungStore(...args),
}));

jest.mock("@/features/quick-panel/customize/services/export-files", () => ({
  cleanupCapturedExports: (...args: unknown[]) => mockCleanupCapturedExports(...args),
}));

function makeExports(items: Array<{ fileName?: string; id: PanelId; label: string }>): GeneratedExport[] {
  return items.map((item, index) => ({
    fileName: item.fileName ?? `${String(index + 1).padStart(2, "0")}-${item.id}.png`,
    id: item.id,
    label: item.label,
    previewUri: `file:///cache/qpbc-exports/${item.id}.png`,
    uri: `file:///cache/qpbc-exports/${item.id}.png`,
  }));
}

describe("ResultScreen and X1-X2 components", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue("dark");
    mockOpenGoodLock.mockResolvedValue(true);
    mockOpenGoodLockInSamsungStore.mockResolvedValue(true);
    useQuickPanelStore.setState({
      exports: makeExports([
        { id: "buttonBox", label: "Button box" },
        { id: "mediaPlayer", label: "Media player" },
        { id: "brightness", label: "Brightness" },
        { id: "volume", label: "Volume" },
      ]),
      lastExportedAdvancedTarget: "controls",
      lastExportedMode: "advanced",
      selectedAdvancedTarget: "controls",
      selectedMode: "advanced",
      step: "exported",
    });
  });

  it("renders X1 emblem, centered title without subtitle, continuous order badges, panel-only labels, scroll fade and 56 dp actions", async () => {
    const nineExports = makeExports([
      { id: "buttonBox", label: "Button box" },
      { id: "mediaPlayer", label: "Media player" },
      { id: "brightness", label: "Brightness" },
      { id: "volume", label: "Volume" },
      { id: "button-1", label: "Wi-Fi" },
      { id: "button-2", label: "Bluetooth" },
      { id: "button-3", label: "Shazam" },
      { id: "button-4", label: "Quick Share" },
      { id: "button-5", label: "Mobile Data" },
    ]);
    useQuickPanelStore.setState({ exports: nineExports, selectedAdvancedTarget: "combined" });

    await render(
      <ThemeProvider>
        <ResultScreen />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("result-accent-glow")).toBeTruthy();
    expect(screen.getByTestId("result-completion-emblem")).toBeTruthy();
    expect(screen.getByText("Exported successfully")).toBeTruthy();
    expect(screen.queryByText("Apply them in QuickStar in the shown order")).toBeNull();
    expect(screen.getByTestId("result-scroll-fade")).toBeTruthy();
    expect(screen.getByTestId("result-footer")).toBeTruthy();
    expect(screen.getByTestId("result-open-good-lock")).toBeTruthy();
    expect(screen.getByTestId("result-back-home")).toBeTruthy();

    for (let index = 0; index < nineExports.length; index += 1) {
      const badge = String(index + 1).padStart(2, "0");
      expect(screen.getByTestId(`result-order-badge-${badge}`)).toHaveTextContent(badge);
      expect(screen.getByText(nineExports[index].label)).toBeTruthy();
      expect(screen.queryByText(nineExports[index].fileName)).toBeNull();
    }
    expect(screen.queryByText(/1024/i)).toBeNull();
  });

  it("supports one tile, odd counts, and light theme rendering", async () => {
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue("light");
    const single = makeExports([{ id: "button-1", label: "Wi-Fi" }]);

    const { rerender } = await render(
      <ThemeProvider>
        <ExportSuccessPanel availableHeight={488} availableWidth={342} exports={single} />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("result-order-badge-01")).toHaveTextContent("01");
    expect(screen.getByText("Wi-Fi")).toBeTruthy();
    expect(screen.getByTestId("result-tile-grid").props.style).toMatchObject({
      justifyContent: "center",
    });

    const oddFive = makeExports([
      { id: "button-1", label: "Wi-Fi" },
      { id: "button-2", label: "Bluetooth" },
      { id: "button-3", label: "Shazam" },
      { id: "button-4", label: "Quick Share" },
      { id: "button-5", label: "Mobile Data" },
    ]);

    await rerender(
      <ThemeProvider>
        <ExportSuccessPanel availableHeight={488} availableWidth={342} exports={oddFive} />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("result-order-badge-05")).toHaveTextContent("05");
    expect(screen.getByText("Mobile Data")).toBeTruthy();
    expect(screen.getByTestId("result-tile-grid").props.style).toMatchObject({
      justifyContent: "flex-start",
    });
  });

  it("preserves Good Lock order and contiguous filenames while ignoring disabled Controls", () => {
    const outerRect = { height: 400, radius: 24, width: 220, x: 10, y: 40 };
    const rect = { height: 60, radius: 16, width: 100, x: 20, y: 60 };
    const controlPanels = {
      brightness: { ...rect, y: 130 },
      buttonBox: rect,
      mediaPlayer: { ...rect, y: 270 },
      volume: { ...rect, y: 200 },
    };

    const controlsPreset = createAdvancedPreset({
      enabledPanels: ["buttonBox", "brightness", "mediaPlayer"],
      grid: { columns: 4, rows: 8 },
      outerRect,
      panels: controlPanels,
      screenshotHeight: 800,
      screenshotWidth: 400,
    });
    expect(controlsPreset.goodLockOrder).toEqual(["buttonBox", "mediaPlayer", "brightness"]);

    const combinedPreset = createCombinedPreset({
      buttons: [
        { customIconId: null, id: "button-1", label: "Wi-Fi", rect: { ...rect, y: 340 } },
        { customIconId: "music", id: "button-2", label: "Shazam", rect: { ...rect, x: 120, y: 340 } },
      ],
      controlPanels,
      enabledControls: ["buttonBox", "brightness"],
      grid: { columns: 4, rows: 8 },
      outerRect,
      screenshotHeight: 800,
      screenshotWidth: 400,
    });
    expect(combinedPreset.goodLockOrder).toEqual([
      "buttonBox",
      "brightness",
      "button-1",
      "button-2",
    ]);
    expect(combinedPreset.goodLockOrder.map((id) => combinedPreset.panels[id].fileName)).toEqual([
      "01-control-button-box.png",
      "02-control-brightness.png",
      "03-button-wi-fi.png",
      "04-button-shazam.png",
    ]);
  });

  it("opens X2 Neutral dialog on Good Lock failure with Close, Galaxy Store and manual Gallery guidance, preserving Result", async () => {
    mockOpenGoodLock.mockResolvedValue(false);

    await render(
      <ThemeProvider>
        <ResultScreen />
      </ThemeProvider>,
    );

    await fireEvent.press(screen.getByTestId("result-open-good-lock"));

    await waitFor(() => {
      expect(screen.getByTestId("good-lock-unavailable-dialog")).toBeTruthy();
    });
    expect(screen.getByText("Good Lock can’t be opened")).toBeTruthy();
    expect(
      screen.getByText(/Gallery → Quick Panel Exports/),
    ).toBeTruthy();
    expect(screen.getByTestId("good-lock-dialog-close")).toHaveTextContent("Close");
    expect(screen.getByTestId("good-lock-dialog-store")).toHaveTextContent("Galaxy Store");
    expect(mockCleanupCapturedExports).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId("good-lock-dialog-close"));
    await waitFor(() => {
      expect(screen.queryByTestId("good-lock-unavailable-dialog")).toBeNull();
    });
    expect(screen.getByText("Button box")).toBeTruthy();
    expect(mockDismissTo).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId("result-open-good-lock"));
    await waitFor(() => {
      expect(screen.getByTestId("good-lock-dialog-store")).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId("good-lock-dialog-store"));
    await waitFor(() => {
      expect(mockOpenGoodLockInSamsungStore).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByText("Button box")).toBeTruthy();
    expect(mockCleanupCapturedExports).not.toHaveBeenCalled();
  });

  it("prevents duplicate external launches during in-flight Good Lock and Galaxy Store taps", async () => {
    let resolveGoodLock!: (value: boolean) => void;
    let resolveStore!: (value: boolean) => void;
    mockOpenGoodLock.mockImplementation(
      () => new Promise<boolean>((resolve) => { resolveGoodLock = resolve; }),
    );
    mockOpenGoodLockInSamsungStore.mockImplementation(
      () => new Promise<boolean>((resolve) => { resolveStore = resolve; }),
    );

    const { result } = await renderHook(() => useGoodLockLink());

    let firstLaunch!: Promise<void>;
    let duplicateLaunch!: Promise<void>;
    await act(async () => {
      firstLaunch = result.current.openGoodLockApp();
      duplicateLaunch = result.current.openGoodLockApp();
    });
    expect(mockOpenGoodLock).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveGoodLock(false);
      await Promise.all([firstLaunch, duplicateLaunch]);
    });
    expect(result.current.isGoodLockDialogOpen).toBe(true);

    let firstStore!: Promise<void>;
    let duplicateStore!: Promise<void>;
    await act(async () => {
      firstStore = result.current.openSamsungStore();
      duplicateStore = result.current.openSamsungStore();
    });
    expect(mockOpenGoodLockInSamsungStore).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveStore(true);
      await Promise.all([firstStore, duplicateStore]);
    });
    expect(result.current.isGoodLockDialogOpen).toBe(false);
  });

  it("disables Close and shows spinner when Galaxy Store is opening", async () => {
    const onClose = jest.fn();
    const onStore = jest.fn().mockResolvedValue(undefined);

    await render(
      <ThemeProvider>
        <GoodLockUnavailableDialog
          isOpeningSamsungStore
          onClose={onClose}
          onOpenSamsungStore={onStore}
          open
        />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("good-lock-dialog-store-spinner")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("good-lock-dialog-close"));
    await fireEvent.press(screen.getByTestId("good-lock-dialog-store"));
    expect(onClose).not.toHaveBeenCalled();
    expect(onStore).not.toHaveBeenCalled();
  });

  it("cleans only Result-owned captures on Back home while preserving last-success target preselection", async () => {
    const exported = makeExports([
      { id: "buttonBox", label: "Button box" },
      { id: "mediaPlayer", label: "Media player" },
    ]);
    useQuickPanelStore.setState({
      exports: exported,
      lastExportedAdvancedTarget: "combined",
      lastExportedMode: "advanced",
      selectedAdvancedTarget: "combined",
      selectedMode: "advanced",
      step: "exported",
    });

    const rendered = await render(
      <ThemeProvider>
        <ResultScreen />
      </ThemeProvider>,
    );

    expect(mockCleanupCapturedExports).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("result-back-home"));
    expect(mockDismissTo).toHaveBeenCalledWith("/");
    expect(useQuickPanelStore.getState().lastExportedAdvancedTarget).toBe("combined");
    expect(useQuickPanelStore.getState().step).toBe("landing");

    await rendered.unmount();
    expect(mockCleanupCapturedExports).toHaveBeenCalledTimes(1);
    expect(mockCleanupCapturedExports).toHaveBeenCalledWith(exported);
  });

  it("redirects to home when ResultScreen mounts with no exports", async () => {
    useQuickPanelStore.setState({ exports: [] });

    await render(
      <ThemeProvider>
        <ResultScreen />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("result-redirect")).toHaveTextContent("/");
  });
});
