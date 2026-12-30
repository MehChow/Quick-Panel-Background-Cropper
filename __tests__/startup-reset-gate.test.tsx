import ResetProbeRoute from "@/app/reset-probe";
import { StartupResetGate } from "@/features/quick-panel/startup/StartupResetGate";
import { useStartupResetGate } from "@/features/quick-panel/startup/useStartupResetGate";
import { UpdateDialogCoordinator } from "@/features/quick-panel/home/play-update/UpdateDialogCoordinator";
import { activeReleaseAnnouncementId } from "@/features/quick-panel/release/ReleaseAnnouncementContent";
import {
  getDefaultPreselectedTarget,
  saveCalibrations,
} from "@/features/quick-panel/store/calibration-storage";
import {
  acknowledgeReleaseAnnouncement,
  loadAcknowledgedReleaseAnnouncement,
} from "@/features/quick-panel/store/launch-storage";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import * as startupStorage from "@/features/quick-panel/store/startup-storage";
import { ThemeProvider } from "@/theme";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react-native";
import { useEffect } from "react";
import { BackHandler, Text } from "react-native";
import i18n from "../i18next/i18next";
import en from "../i18next/locales/en";
import es from "../i18next/locales/es";
import zh from "../i18next/locales/zh";
import type { MockMmkvFaults } from "../jest.setup";
import {
  legacyFull1xMmkvSnapshot,
  legacyPreferencesOnly1xMmkvSnapshot,
  reusedThreeTargetCalibrations,
} from "../test-fixtures/qpbc-baseline-fixtures";

const mockRunColdStartCacheMaintenance = jest.fn(() => Promise.resolve());
const mockSplashHide = jest.fn();
const mockPlayUpdateCheck = jest.fn(() =>
  Promise.resolve({ available: false, versionCode: 0, status: 0 }),
);
const mockRouteMountEffect = jest.fn();
let mockPathname = "/";

jest.mock("@/features/quick-panel/cache/cache-maintenance", () => ({
  runColdStartCacheMaintenance: () => mockRunColdStartCacheMaintenance(),
}));

jest.mock("expo-splash-screen", () => ({
  hide: () => mockSplashHide(),
  preventAutoHideAsync: () => Promise.resolve(),
  setOptions: jest.fn(),
}));

jest.mock("expo-application", () => ({
  nativeBuildVersion: "30000051",
}));

jest.mock("expo-router", () => {
  const React = jest.requireActual("react");
  const { Text: RNText } = jest.requireActual("react-native");
  return {
    Redirect: ({ href }: { href: string }) =>
      React.createElement(RNText, { testID: "router-redirect" }, href),
    usePathname: () => mockPathname,
    useRouter: () => ({
      back: jest.fn(),
      canGoBack: () => false,
      replace: jest.fn(),
    }),
  };
});

jest.mock("@/features/quick-panel/home/play-update/play-update-native", () => ({
  playUpdate: {
    check: () => mockPlayUpdateCheck(),
    start: jest.fn(() => Promise.resolve("declined")),
    complete: jest.fn(() => Promise.resolve(true)),
    addListener: () => ({ remove: jest.fn() }),
  },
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
jest.mock("expo-linear-gradient", () => {
  const React = jest.requireActual("react");
  const { View: RNView } = jest.requireActual("react-native");
  return {
    LinearGradient: (props: Record<string, unknown>) =>
      React.createElement(RNView, props),
  };
});
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 34, bottom: 24, left: 0, right: 0 }),
}));

interface MmkvTestGlobals {
  __mmkvInstances?: Map<string, Map<string, boolean | number | string>>;
  __mmkvExistingIds?: Set<string>;
  __mmkvFaults?: MockMmkvFaults;
}

function getMmkvGlobals(): MmkvTestGlobals {
  return globalThis as typeof globalThis & MmkvTestGlobals;
}

function seedInstance(
  id: string,
  entries: Readonly<Record<string, boolean | number | string>>,
) {
  const globals = getMmkvGlobals();
  let map = globals.__mmkvInstances?.get(id);
  if (!map) {
    map = new Map();
    globals.__mmkvInstances?.set(id, map);
  }
  map.clear();
  for (const [key, value] of Object.entries(entries)) {
    map.set(key, value);
  }
  globals.__mmkvExistingIds?.add(id);
  return map;
}

function ProtectedDirectRoute({ routeName }: { routeName: string }) {
  const controlsCalibrated = useQuickPanelStore(
    (state) => state.advancedCalibration !== null,
  );
  useEffect(() => {
    mockRouteMountEffect(routeName);
  }, [routeName]);
  return (
    <Text testID="protected-route">
      {`${routeName}:${controlsCalibrated ? "calibrated" : "empty"}:${getDefaultPreselectedTarget()}`}
    </Text>
  );
}

describe("StartupResetGate", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    mockPathname = "/";
    startupStorage.resetStorageRuntimeForTests();
    useQuickPanelStore.setState({
      advancedCalibration: null,
      advancedButtonsCalibration: null,
      advancedCombinedCalibration: null,
      lastExportedAdvancedTarget: null,
    });
    await i18n.changeLanguage("en");
  });

  it("blocks direct routes, store hydration, cache maintenance, and launch dialogs until Continue, and preserves legacy data on Exit/Back/relaunch", async () => {
    mockPathname = "/customize";
    const legacyMap = seedInstance(startupStorage.LEGACY_STORAGE_ID, legacyFull1xMmkvSnapshot);
    const legacyBefore = Object.fromEntries(legacyMap.entries());
    const exitSpy = jest.spyOn(BackHandler, "exitApp").mockImplementation(() => {});
    let backListener: (() => boolean) | undefined;
    const backSpy = jest
      .spyOn(BackHandler, "addEventListener")
      .mockImplementation((_event, listener) => {
        backListener = listener as () => boolean;
        return { remove: jest.fn() };
      });

    const firstMount = await render(
      <ThemeProvider>
        <StartupResetGate>
          <ProtectedDirectRoute routeName="/customize" />
          <UpdateDialogCoordinator />
        </StartupResetGate>
      </ThemeProvider>,
    );

    expect(screen.getByTestId("startup-reset-gate-blocked")).toBeTruthy();
    expect(screen.getByText(en.translation.resetUpgrade.title)).toBeTruthy();
    expect(screen.getByText(en.translation.resetUpgrade.body)).toBeTruthy();
    expect(screen.queryByTestId("protected-route")).toBeNull();
    expect(mockRouteMountEffect).not.toHaveBeenCalled();
    expect(mockRunColdStartCacheMaintenance).not.toHaveBeenCalled();
    expect(mockPlayUpdateCheck).not.toHaveBeenCalled();
    expect(mockSplashHide).toHaveBeenCalledTimes(1);
    expect(useQuickPanelStore.getState().advancedCalibration).toBeNull();
    expect(getMmkvGlobals().__mmkvExistingIds?.has(startupStorage.STORAGE_V2_ID)).toBe(false);

    // Tapping scrim does not dismiss or unblock
    await fireEvent.press(
      screen.getByTestId("startup-reset-dialog-scrim", { includeHiddenElements: true }),
    );
    expect(screen.getByTestId("startup-reset-gate-blocked")).toBeTruthy();
    expect(exitSpy).not.toHaveBeenCalled();

    // Tapping Exit leaves legacy data untouched
    await fireEvent.press(screen.getByTestId("startup-reset-exit"));
    expect(exitSpy).toHaveBeenCalledTimes(1);
    expect(Object.fromEntries(legacyMap.entries())).toEqual(legacyBefore);
    expect(getMmkvGlobals().__mmkvExistingIds?.has(startupStorage.STORAGE_V2_ID)).toBe(false);

    // Hardware Android Back also exits and preserves legacy data
    await act(async () => {
      expect(backListener?.()).toBe(true);
    });
    expect(exitSpy).toHaveBeenCalledTimes(2);
    expect(Object.fromEntries(legacyMap.entries())).toEqual(legacyBefore);

    // Simulating process death and relaunch re-offers the warning
    await firstMount.unmount();
    startupStorage.resetStorageRuntimeForTests();

    await render(
      <ThemeProvider>
        <StartupResetGate>
          <ProtectedDirectRoute routeName="/customize" />
          <UpdateDialogCoordinator />
        </StartupResetGate>
      </ThemeProvider>,
    );

    expect(screen.getByTestId("startup-reset-gate-blocked")).toBeTruthy();
    expect(Object.fromEntries(legacyMap.entries())).toEqual(legacyBefore);

    exitSpy.mockRestore();
    backSpy.mockRestore();
  });

  it("guards double-tap Continue, clears legacy storage, starts at Controls only, and keeps launch announcement independent", async () => {
    const legacyMap = seedInstance(startupStorage.LEGACY_STORAGE_ID, legacyFull1xMmkvSnapshot);
    const otherStore = seedInstance("other-store", { keep: "yes" });
    const confirmSpy = jest.spyOn(startupStorage, "confirmLegacyResetAndInitializeV2");

    // Verify synchronous double-tap on the controller executes cleanup exactly once
    const { result } = await renderHook(() => useStartupResetGate());
    await act(async () => {
      result.current.handleContinue();
      result.current.handleContinue();
    });
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(legacyMap.size).toBe(0);
    expect(otherStore.get("keep")).toBe("yes");

    // Re-seed legacy store to also verify full StartupResetGate UI flow + independent announcement
    confirmSpy.mockClear();
    startupStorage.resetStorageRuntimeForTests();
    getMmkvGlobals().__mmkvInstances?.get(startupStorage.STORAGE_V2_ID)?.clear();
    getMmkvGlobals().__mmkvExistingIds?.delete(startupStorage.STORAGE_V2_ID);
    const uiLegacyMap = seedInstance(startupStorage.LEGACY_STORAGE_ID, legacyFull1xMmkvSnapshot);

    await render(
      <ThemeProvider>
        <StartupResetGate>
          <ProtectedDirectRoute routeName="/" />
          <UpdateDialogCoordinator />
        </StartupResetGate>
      </ThemeProvider>,
    );

    await fireEvent.press(screen.getByTestId("startup-reset-continue"));

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(uiLegacyMap.size).toBe(0);
    expect(otherStore.get("keep")).toBe("yes");
    expect(screen.queryByTestId("startup-reset-gate-blocked")).toBeNull();
    expect(screen.getByTestId("protected-route")).toHaveTextContent("/:empty:controls");
    expect(mockRunColdStartCacheMaintenance).toHaveBeenCalledTimes(1);

    // Launch release announcement opens independently after Continue (old ack & pending Play flag were cleared)
    expect(screen.getByText(en.translation.releaseAnnouncement.v2_0.gotIt)).toBeTruthy();
    expect(screen.queryByText(en.translation.playUpdate.successTitle)).toBeNull();

    // Dismissing announcement writes only to 2.x
    await fireEvent.press(
      screen.getByText(en.translation.releaseAnnouncement.v2_0.gotIt),
    );
    expect(loadAcknowledgedReleaseAnnouncement()).toBe(
      activeReleaseAnnouncementId,
    );

    confirmSpy.mockRestore();
  });

  it("skips warning on clean installs and preserves saved 2.x layouts across relaunch", async () => {
    const first = await render(
      <ThemeProvider>
        <StartupResetGate>
          <ProtectedDirectRoute routeName="/" />
        </StartupResetGate>
      </ThemeProvider>,
    );

    expect(screen.queryByTestId("startup-reset-gate-blocked")).toBeNull();
    expect(screen.getByTestId("protected-route")).toHaveTextContent("/:empty:controls");
    expect(mockRunColdStartCacheMaintenance).toHaveBeenCalledTimes(1);

    saveCalibrations(reusedThreeTargetCalibrations);
    acknowledgeReleaseAnnouncement(activeReleaseAnnouncementId);
    await first.unmount();

    startupStorage.resetStorageRuntimeForTests();
    await render(
      <ThemeProvider>
        <StartupResetGate>
          <ProtectedDirectRoute routeName="/select-mode" />
          <UpdateDialogCoordinator />
        </StartupResetGate>
      </ThemeProvider>,
    );

    expect(screen.queryByTestId("startup-reset-gate-blocked")).toBeNull();
    expect(screen.getByTestId("protected-route")).toHaveTextContent(
      "/select-mode:calibrated:controls",
    );
    expect(screen.queryByText(en.translation.releaseAnnouncement.v2_0.gotIt)).toBeNull();
  });

  it("offers Retry and Exit on unreadable storage and failed cleanup, then recovers once storage works", async () => {
    seedInstance(startupStorage.LEGACY_STORAGE_ID, legacyPreferencesOnly1xMmkvSnapshot);
    const faults = getMmkvGlobals().__mmkvFaults!;
    faults.clearAllError = {
      [startupStorage.LEGACY_STORAGE_ID]: new Error("write lock"),
    };

    await render(
      <ThemeProvider>
        <StartupResetGate>
          <ProtectedDirectRoute routeName="/" />
        </StartupResetGate>
      </ThemeProvider>,
    );

    await fireEvent.press(screen.getByTestId("startup-reset-continue"));
    expect(screen.getByText(en.translation.resetUpgrade.errorTitle)).toBeTruthy();
    expect(screen.getByText(en.translation.resetUpgrade.cleanupFailedBody)).toBeTruthy();
    expect(screen.queryByTestId("protected-route")).toBeNull();

    // Clear fault and tap Retry
    delete faults.clearAllError;
    await fireEvent.press(screen.getByTestId("startup-reset-retry"));

    expect(screen.queryByTestId("startup-reset-gate-blocked")).toBeNull();
    expect(screen.getByTestId("protected-route")).toHaveTextContent("/:empty:controls");
  });

  it("blocks on unreadable 2.x storage without erasing data and recovers on Retry", async () => {
    const v2Map = seedInstance(startupStorage.STORAGE_V2_ID, {
      [startupStorage.storageBoundaryKey]: "{corrupted",
      "quick-panel.calibrations": JSON.stringify(reusedThreeTargetCalibrations),
    });

    await render(
      <ThemeProvider>
        <StartupResetGate>
          <ProtectedDirectRoute routeName="/customize" />
          <UpdateDialogCoordinator />
        </StartupResetGate>
      </ThemeProvider>,
    );

    expect(screen.getByTestId("startup-reset-gate-blocked")).toBeTruthy();
    expect(screen.getByText(en.translation.resetUpgrade.errorTitle)).toBeTruthy();
    expect(screen.getByText(en.translation.resetUpgrade.unreadableBody)).toBeTruthy();
    expect(screen.queryByTestId("protected-route")).toBeNull();
    expect(mockRunColdStartCacheMaintenance).not.toHaveBeenCalled();
    expect(v2Map.has("quick-panel.calibrations")).toBe(true);

    // Repair boundary record and tap Retry -> preserves saved calibrations without clearing
    v2Map.set(
      startupStorage.storageBoundaryKey,
      JSON.stringify({
        schemaVersion: 2,
        state: "ready",
        legacyResetOrigin: "legacy-reset",
        updatedAt: 1766700000000,
      }),
    );
    await fireEvent.press(screen.getByTestId("startup-reset-retry"));

    expect(screen.queryByTestId("startup-reset-gate-blocked")).toBeNull();
    expect(screen.getByTestId("protected-route")).toHaveTextContent(
      "/customize:calibrated:controls",
    );
  });

  it("resumes an interrupted authorized reset on relaunch without re-prompting", async () => {
    const legacyMap = seedInstance(startupStorage.LEGACY_STORAGE_ID, legacyFull1xMmkvSnapshot);
    seedInstance(startupStorage.STORAGE_V2_ID, {
      [startupStorage.storageBoundaryKey]: JSON.stringify({
        schemaVersion: 2,
        state: "reset-authorized",
        legacyResetOrigin: "legacy-reset",
        updatedAt: 1766700000000,
      }),
    });

    await render(
      <ThemeProvider>
        <StartupResetGate>
          <ProtectedDirectRoute routeName="/" />
        </StartupResetGate>
      </ThemeProvider>,
    );

    expect(screen.queryByTestId("startup-reset-gate-blocked")).toBeNull();
    expect(legacyMap.size).toBe(0);
    expect(screen.getByTestId("protected-route")).toHaveTextContent("/:empty:controls");
    expect(startupStorage.readStorageBoundaryRecord()?.state).toBe("ready");
  });

  it.each([
    ["en", en.translation.resetUpgrade],
    ["zh", zh.translation.resetUpgrade],
    ["es", es.translation.resetUpgrade],
  ] as const)(
    "presents localized Continue / Exit warning in %s",
    async (locale, copy) => {
      await i18n.changeLanguage(locale);
      seedInstance(startupStorage.LEGACY_STORAGE_ID, legacyPreferencesOnly1xMmkvSnapshot);

      await render(
        <ThemeProvider>
          <StartupResetGate>
            <ProtectedDirectRoute routeName="/" />
          </StartupResetGate>
        </ThemeProvider>,
      );

      expect(screen.getByText(copy.title)).toBeTruthy();
      expect(screen.getByText(copy.body)).toBeTruthy();
      expect(screen.getByTestId("startup-reset-continue")).toHaveTextContent(
        copy.continueAction,
      );
      expect(screen.getByTestId("startup-reset-exit")).toHaveTextContent(
        copy.exitAction,
      );
    },
  );

  it("guards /reset-probe to development builds only", async () => {
    const devGlobal = globalThis as typeof globalThis & { __DEV__: boolean };
    const prevDev = devGlobal.__DEV__;
    try {
      devGlobal.__DEV__ = true;
      await render(
        <ThemeProvider>
          <ResetProbeRoute />
        </ThemeProvider>,
      );
      expect(screen.getByTestId("reset-probe-screen")).toBeTruthy();

      devGlobal.__DEV__ = false;
      await render(
        <ThemeProvider>
          <ResetProbeRoute />
        </ThemeProvider>,
      );
      expect(screen.getByTestId("router-redirect")).toHaveTextContent("/");
    } finally {
      devGlobal.__DEV__ = prevDev;
    }
  });
});
