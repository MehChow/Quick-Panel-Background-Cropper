import UpdateDialogPreviewRoute from "@/app/update-dialog-preview";
import { LandingScreen } from "@/features/quick-panel/home/LandingScreen";
import { UpdateDialogCoordinator } from "@/features/quick-panel/home/play-update/UpdateDialogCoordinator";
import { activeReleaseAnnouncementId } from "@/features/quick-panel/release/ReleaseAnnouncementContent";
import { acknowledgeReleaseAnnouncement } from "@/features/quick-panel/store/launch-storage";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import { resetStorageRuntimeForTests } from "@/features/quick-panel/store/startup-storage";
import { darkTheme, lightTheme, ThemeProvider } from "@/theme";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { ComponentProps } from "react";
import { Appearance, Dimensions, View } from "react-native";
import i18n from "../i18next/i18next";
import en from "../i18next/locales/en";
import es from "../i18next/locales/es";
import zh from "../i18next/locales/zh";

const mockRouterPush = jest.fn();
const mockRouterBack = jest.fn();
const mockRouterReplace = jest.fn();
let mockPathname = "/";
let mockShouldShowBuildVersion = true;
const mockPlayCheck = jest.fn();
const mockPlayStart = jest.fn();
const mockPlayComplete = jest.fn();
let mockUpdateListener:
  | ((state: { bytesDownloaded: number; status: number; totalBytes: number }) => void)
  | undefined;

jest.mock("@/data/images", () => ({
  images: { exampleSrc: "mock-example-src" },
}));

jest.mock("@/features/quick-panel/shared/buildFlags", () => ({
  get shouldShowBuildVersion() {
    return mockShouldShowBuildVersion;
  },
}));

jest.mock("expo-application", () => ({
  nativeApplicationVersion: "1.7.5",
  nativeBuildVersion: "30000051",
}));

jest.mock("expo-router", () => ({
  Redirect: ({ href }: { href: string }) => {
    const { Text } = jest.requireActual("react-native");
    return <Text testID="router-redirect">{href}</Text>;
  },
  usePathname: () => mockPathname,
  useRouter: () => ({
    back: mockRouterBack,
    canGoBack: () => true,
    push: mockRouterPush,
    replace: mockRouterReplace,
  }),
}));

jest.mock("expo-splash-screen", () => ({
  hide: jest.fn(),
  preventAutoHideAsync: () => Promise.resolve(),
  setOptions: jest.fn(),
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
  useSafeAreaInsets: () => ({ bottom: 24, left: 0, right: 0, top: 34 }),
}));
jest.mock("expo-image", () => {
  const { View: MockImage } = jest.requireActual("react-native");
  return {
    Image: (props: ComponentProps<typeof View> & { source?: unknown }) => (
      <MockImage {...props} />
    ),
  };
});
jest.mock("@/features/quick-panel/home/play-update/play-update-native", () => ({
  playUpdate: {
    check: (...args: unknown[]) => mockPlayCheck(...args),
    start: (...args: unknown[]) => mockPlayStart(...args),
    complete: (...args: unknown[]) => mockPlayComplete(...args),
    addListener: (_: string, listener: typeof mockUpdateListener) => {
      mockUpdateListener = listener;
      return {
        remove: () => {
          mockUpdateListener = undefined;
        },
      };
    },
  },
}));

describe("Landing (L1) and Launch Dialogs (L2-L6)", () => {
  const devGlobal = globalThis as typeof globalThis & { __DEV__: boolean };
  const originalDev = devGlobal.__DEV__;
  const originalWindow = Dimensions.get("window");

  beforeEach(async () => {
    jest.clearAllMocks();
    devGlobal.__DEV__ = originalDev;
    mockShouldShowBuildVersion = true;
    mockPathname = "/";
    mockPlayCheck.mockResolvedValue({ available: false, status: 0, versionCode: 0 });
    mockPlayStart.mockResolvedValue("declined");
    mockPlayComplete.mockResolvedValue(true);
    resetStorageRuntimeForTests();
    Dimensions.set({ window: { ...originalWindow, height: 844, width: 390 } });
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue("dark");
    await i18n.changeLanguage("en");
  });

  afterAll(() => {
    devGlobal.__DEV__ = originalDev;
    Dimensions.set({ window: originalWindow });
  });

  it.each([
    ["en", en.translation],
    ["zh", zh.translation],
    ["es", es.translation],
  ] as const)(
    "renders L1 Landing with approved preview artwork, localized copy, real build metadata, and working CTA in %s",
    async (locale, copy) => {
      devGlobal.__DEV__ = false;
      await i18n.changeLanguage(locale);

      await render(
        <ThemeProvider>
          <LandingScreen />
        </ThemeProvider>,
      );

      expect(screen.getByTestId("landing-headline")).toHaveTextContent(copy.home.title);
      expect(screen.getByTestId("landing-subtitle")).toHaveTextContent(copy.home.subtitle);
      expect(screen.getByTestId("landing-preview-caption")).toHaveTextContent(
        copy.landing.previewCaption,
      );
      expect(screen.getByTestId("landing-preview-image").props.source).toBe(
        "mock-example-src",
      );
      expect(screen.queryByTestId("landing-build-version")).toBeNull();
      expect(screen.getByTestId("landing-settings-button")).toHaveProp(
        "accessibilityLabel",
        copy.settings.openAccessibilityLabel,
      );

      await fireEvent.press(screen.getByTestId("landing-settings-button"));
      expect(mockRouterPush).toHaveBeenCalledWith("/settings");

      await fireEvent.press(screen.getByTestId("landing-start-cta"));
      expect(mockRouterPush).toHaveBeenCalledWith("/select-mode");
      expect(useQuickPanelStore.getState().step).toBe("selectMode");
    },
  );

  it("keeps app version off Home in both dev and production builds", async () => {
    devGlobal.__DEV__ = true;
    const devView = await render(
      <ThemeProvider>
        <LandingScreen />
      </ThemeProvider>,
    );
    expect(screen.queryByTestId("landing-build-version")).toBeNull();
    expect(screen.getByTestId("landing-settings-button")).toBeTruthy();
    await devView.unmount();

    devGlobal.__DEV__ = false;
    mockShouldShowBuildVersion = true;
    await render(
      <ThemeProvider>
        <LandingScreen />
      </ThemeProvider>,
    );
    expect(screen.queryByTestId("landing-build-version")).toBeNull();
    expect(screen.getByTestId("landing-settings-button")).toBeTruthy();
  });

  it("scales artwork on short and narrow phones while keeping Start customizing anchored and reachable", async () => {
    Dimensions.set({ window: { ...originalWindow, height: 568, width: 320 } });

    await render(
      <ThemeProvider>
        <LandingScreen />
      </ThemeProvider>,
    );

    const artwork = screen.getByTestId("landing-preview-artwork");
    expect(artwork.props.style.width).toBeLessThan(248);
    expect(artwork.props.style.width).toBeGreaterThanOrEqual(148);
    expect(screen.getByTestId("landing-footer")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("landing-start-cta"));
    expect(mockRouterPush).toHaveBeenCalledWith("/select-mode");
  });

  it("re-themes Landing and an open launch dialog live on system appearance changes without losing state", async () => {
    let appearanceListener: ((prefs: { colorScheme: "light" | "dark" | null }) => void) | null =
      null;
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue("dark");
    jest.spyOn(Appearance, "addChangeListener").mockImplementation((listener) => {
      appearanceListener = listener as typeof appearanceListener;
      return { remove: jest.fn() };
    });

    await render(
      <ThemeProvider>
        <LandingScreen />
        <UpdateDialogCoordinator />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("release-announcement-dialog").props.style.backgroundColor).toBe(
      darkTheme.colors.surface,
    );
    expect(screen.getByTestId("landing-headline").props.style[0].color).toBe(
      darkTheme.colors.ink,
    );

    // Live switch to Light theme (Caramel cream)
    await act(async () => {
      appearanceListener?.({ colorScheme: "light" });
    });

    expect(screen.getByTestId("release-announcement-dialog").props.style.backgroundColor).toBe(
      lightTheme.colors.surface,
    );
    expect(screen.getByTestId("landing-headline").props.style[0].color).toBe(
      lightTheme.colors.ink,
    );
  });

  it("exercises full Play update UI flow from offer -> disabled start -> downloading -> installing -> error -> retry", async () => {
    acknowledgeReleaseAnnouncement(activeReleaseAnnouncementId);
    let resolveStart: (value: "accepted" | "declined" | "failed") => void = () => {};
    mockPlayCheck.mockResolvedValue({ available: true, status: 0, versionCode: 30000052 });
    mockPlayStart.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveStart = resolve;
        }),
    );

    await render(
      <ThemeProvider>
        <UpdateDialogCoordinator />
      </ThemeProvider>,
    );

    // L3 Offer appears
    await waitFor(() => expect(screen.getByTestId("play-update-dialog-offer")).toBeTruthy());
    expect(screen.getByText(en.translation.playUpdate.title)).toBeTruthy();

    // Tap Update -> disabled start state (no duplicate starts)
    await fireEvent.press(screen.getByTestId("play-update-confirm"));
    expect(screen.getByTestId("play-update-confirm").props.accessibilityState.disabled).toBe(true);
    expect(mockPlayStart).toHaveBeenCalledTimes(1);

    // Play accepted -> L4 unknown progress
    await act(async () => {
      resolveStart("accepted");
    });
    expect(screen.getByTestId("play-update-dialog-updating")).toBeTruthy();
    expect(screen.getByTestId("play-update-progress-label")).toHaveTextContent(
      en.translation.playUpdate.downloading,
    );

    // L4 known 50% progress
    await act(() => {
      mockUpdateListener?.({ bytesDownloaded: 50, status: 2, totalBytes: 100 });
    });
    expect(screen.getByTestId("play-update-progress-percent")).toHaveTextContent("50%");

    // Installing -> status 3
    await act(() => {
      mockUpdateListener?.({ bytesDownloaded: 100, status: 3, totalBytes: 100 });
    });
    expect(screen.getByText(en.translation.playUpdate.installingTitle)).toBeTruthy();

    // Failure -> L5 Error
    await act(() => {
      mockUpdateListener?.({ bytesDownloaded: 100, status: 5, totalBytes: 100 });
    });
    expect(screen.getByTestId("play-update-dialog-error")).toBeTruthy();
    expect(screen.getByText(en.translation.playUpdate.failedTitle)).toBeTruthy();
    expect(screen.getByTestId("play-update-confirm")).toHaveTextContent(
      en.translation.playUpdate.retry,
    );

    // Retry -> triggers start again
    mockPlayStart.mockResolvedValueOnce("accepted");
    await fireEvent.press(screen.getByTestId("play-update-confirm"));
    expect(mockPlayStart).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId("play-update-dialog-updating")).toBeTruthy();

    // Downloaded -> status 11 triggers automatic restart (complete)
    await act(() => {
      mockUpdateListener?.({ bytesDownloaded: 100, status: 11, totalBytes: 100 });
    });
    expect(mockPlayComplete).toHaveBeenCalledTimes(1);
  });

  it("redirects /update-dialog-preview home outside development", async () => {
    devGlobal.__DEV__ = false;
    await render(<UpdateDialogPreviewRoute />);
    expect(screen.getByTestId("router-redirect").props.children).toBe("/");
    expect(screen.queryByTestId("update-dialog-preview-screen")).toBeNull();
  });

  it.each([
    ["en", "dark", 390], ["en", "light", 320],
    ["zh", "dark", 320], ["zh", "light", 430],
    ["es", "dark", 430], ["es", "light", 390],
    ["es", "light", 320], ["en", "dark", 600],
  ] as const)(
    "renders /update-dialog-preview across L2-L6 in %s, %s at %i dp",
    async (locale, scheme, width) => {
      devGlobal.__DEV__ = true;
      jest.spyOn(Appearance, "getColorScheme").mockReturnValue(scheme);
      Dimensions.set({ window: { ...originalWindow, width, height: width === 320 ? 568 : 844 } });
      await i18n.changeLanguage(locale);
      await render(
        <ThemeProvider>
          <UpdateDialogPreviewRoute />
        </ThemeProvider>,
      );

      expect(screen.getByTestId("update-dialog-preview-screen")).toBeTruthy();

      await fireEvent.press(screen.getByTestId("update-preview-state-announcement"));
      expect(screen.getByTestId("release-announcement-dialog")).toHaveStyle({
        width: Math.min(width - 48, 342),
      });
      expect(screen.getByTestId("release-upgrade-note")).toHaveTextContent(
        i18n.t("resetUpgrade.note"),
      );
      await fireEvent.press(screen.getByTestId("release-announcement-action"));
      expect(screen.queryByTestId("release-announcement-dialog")).toBeNull();

      await fireEvent.press(screen.getByTestId("update-preview-state-progress"));
      expect(screen.getByTestId("play-update-dialog-updating")).toBeTruthy();
      expect(screen.getByTestId("play-update-progress-percent")).toHaveTextContent("50%");
      await fireEvent.press(screen.getByTestId("play-update-close-preview"));
      expect(screen.queryByTestId("play-update-dialog-updating")).toBeNull();

      await fireEvent.press(screen.getByTestId("update-preview-state-error"));
      expect(screen.getByTestId("play-update-dialog-error")).toBeTruthy();
      await fireEvent.press(screen.getByTestId("play-update-postpone"));
      expect(screen.queryByTestId("play-update-dialog-error")).toBeNull();

      await fireEvent.press(screen.getByTestId("update-preview-state-complete"));
      expect(screen.getByTestId("play-update-success-dialog")).toBeTruthy();
      await fireEvent.press(screen.getByTestId("play-update-success-action"));
      expect(screen.queryByTestId("play-update-success-dialog")).toBeNull();
    },
  );
});
