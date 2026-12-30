import { PlayUpdateDialog } from "@/features/quick-panel/home/play-update/PlayUpdateDialog";
import { UpdateDialogCoordinator } from "@/features/quick-panel/home/play-update/UpdateDialogCoordinator";
import { activeReleaseAnnouncementId } from "@/features/quick-panel/release/ReleaseAnnouncementContent";
import {
  acknowledgeReleaseAnnouncement,
  hasCompletedPlayUpdate,
  loadAcknowledgedReleaseAnnouncement,
  savePendingPlayUpdate,
} from "@/features/quick-panel/store/launch-storage";
import { ThemeProvider } from "@/theme";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";

jest.mock("expo-application", () => ({
  nativeApplicationVersion: "2.0.0",
  nativeBuildVersion: "42",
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
jest.mock("@/features/quick-panel/home/play-update/PlayUpdateHost", () => ({
  PlayUpdateHost: ({ blocked }: { blocked?: boolean }) => {
    const React = jest.requireActual("react");
    const { Text } = jest.requireActual("react-native");
    return React.createElement(
      Text,
      { testID: "mock-play-update-host" },
      blocked ? "blocked" : "active",
    );
  },
}));
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe("UpdateDialogCoordinator single launch notice and PlayUpdateDialog", () => {
  it("shows What's new once when queued, suppresses Update complete, consumes completed-update state, and shows nothing on relaunch", async () => {
    savePendingPlayUpdate(42);

    const first = await render(
      <ThemeProvider>
        <UpdateDialogCoordinator />
      </ThemeProvider>,
    );

    // Only L2 What's new is shown; L6 Update complete is suppressed
    expect(screen.getByText("releaseAnnouncement.v2_0.title")).toBeTruthy();
    expect(screen.queryByText("playUpdate.successTitle")).toBeNull();
    expect(screen.getByTestId("mock-play-update-host")).toHaveTextContent("blocked");

    // Completed-update flag is consumed so L6 never appears later
    await waitFor(() => expect(hasCompletedPlayUpdate("42")).toBe(false));

    // Dismissing L2 acknowledges it and unblocks PlayUpdateHost without revealing L6
    await fireEvent.press(screen.getByTestId("release-announcement-action"));
    expect(screen.queryByText("releaseAnnouncement.v2_0.title")).toBeNull();
    expect(screen.queryByText("playUpdate.successTitle")).toBeNull();
    expect(loadAcknowledgedReleaseAnnouncement()).toBe(activeReleaseAnnouncementId);
    expect(screen.getByTestId("mock-play-update-host")).toHaveTextContent("active");

    await first.unmount();

    // Relaunch with no pending notice shows neither L2 nor L6
    await render(
      <ThemeProvider>
        <UpdateDialogCoordinator />
      </ThemeProvider>,
    );
    expect(screen.queryByText("releaseAnnouncement.v2_0.title")).toBeNull();
    expect(screen.queryByText("playUpdate.successTitle")).toBeNull();
    expect(screen.getByTestId("mock-play-update-host")).toHaveTextContent("active");
  });

  it("shows Update complete (L6) only for verified completion with no queued announcement, and dismisses via CTA", async () => {
    acknowledgeReleaseAnnouncement(activeReleaseAnnouncementId);
    savePendingPlayUpdate(42);

    const first = await render(
      <ThemeProvider>
        <UpdateDialogCoordinator />
      </ThemeProvider>,
    );

    expect(screen.getByText("playUpdate.successTitle")).toBeTruthy();
    expect(screen.queryByText("releaseAnnouncement.v2_0.title")).toBeNull();
    expect(screen.getByTestId("mock-play-update-host")).toHaveTextContent("blocked");

    // Closing without acknowledging preserves pending flag across relaunch
    await first.unmount();
    expect(hasCompletedPlayUpdate("42")).toBe(true);

    const second = await render(
      <ThemeProvider>
        <UpdateDialogCoordinator />
      </ThemeProvider>,
    );
    await fireEvent.press(screen.getByTestId("play-update-success-action"));
    expect(screen.queryByText("playUpdate.successTitle")).toBeNull();
    expect(hasCompletedPlayUpdate("42")).toBe(false);
    expect(screen.getByTestId("mock-play-update-host")).toHaveTextContent("active");

    await second.unmount();

    // Relaunch shows nothing
    await render(
      <ThemeProvider>
        <UpdateDialogCoordinator />
      </ThemeProvider>,
    );
    expect(screen.queryByText("playUpdate.successTitle")).toBeNull();
    expect(screen.queryByText("releaseAnnouncement.v2_0.title")).toBeNull();
  });

  it("acknowledges L6 Update complete with Android Back when no announcement is queued", async () => {
    acknowledgeReleaseAnnouncement(activeReleaseAnnouncementId);
    savePendingPlayUpdate(42);

    const rendered = await render(
      <ThemeProvider>
        <UpdateDialogCoordinator />
      </ThemeProvider>,
    );
    const openModal = rendered.container.queryAll(
      (node) => node.type === "Modal" && Boolean(node.props.visible),
    )[0];
    expect(openModal).toBeDefined();
    await fireEvent(openModal!, "requestClose");

    expect(hasCompletedPlayUpdate("42")).toBe(false);
    expect(screen.queryByText("playUpdate.successTitle")).toBeNull();
    expect(screen.getByTestId("mock-play-update-host")).toHaveTextContent("active");
  });

  it("does not show L6 or clear an uncompleted future pending update when build is older", async () => {
    savePendingPlayUpdate(43);

    await render(
      <ThemeProvider>
        <UpdateDialogCoordinator />
      </ThemeProvider>,
    );

    expect(screen.queryByText("playUpdate.successTitle")).toBeNull();
    expect(screen.getByText("releaseAnnouncement.v2_0.title")).toBeTruthy();
    // Pending build 43 has NOT completed on build 42, so it must stay preserved
    expect(hasCompletedPlayUpdate("43")).toBe(true);
  });

  it("disables offer actions while waiting for Play without showing a progress block", async () => {
    const onUpdate = jest.fn();
    const onPostpone = jest.fn();

    await render(
      <ThemeProvider>
        <PlayUpdateDialog
          actionsDisabled
          onPostpone={onPostpone}
          onUpdate={onUpdate}
          open
          progress={null}
          state="offer"
        />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("play-update-confirm").props.accessibilityState.disabled).toBe(true);
    expect(screen.getByTestId("play-update-postpone").props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(screen.getByTestId("play-update-confirm"));
    await fireEvent.press(screen.getByTestId("play-update-postpone"));
    expect(onUpdate).not.toHaveBeenCalled();
    expect(onPostpone).not.toHaveBeenCalled();
    expect(screen.queryByTestId("play-update-progress-block")).toBeNull();
  });

  it("renders non-dismissible downloading states for unknown progress, known progress, and installing", async () => {
    const onUpdate = jest.fn();
    const onPostpone = jest.fn();

    const rendered = await render(
      <ThemeProvider>
        <PlayUpdateDialog
          onPostpone={onPostpone}
          onUpdate={onUpdate}
          open
          progress={null}
          state="updating"
        />
      </ThemeProvider>,
    );

    expect(screen.getByText("playUpdate.downloadingTitle")).toBeTruthy();
    expect(screen.getByText("playUpdate.downloadingDescription")).toBeTruthy();
    expect(screen.getByTestId("play-update-progress-label")).toHaveTextContent(
      "playUpdate.downloading",
    );
    expect(screen.getByTestId("play-update-progress-indeterminate")).toBeTruthy();
    expect(screen.queryByTestId("play-update-progress-percent")).toBeNull();
    expect(screen.queryByTestId("play-update-actions")).toBeNull();

    // Scrim press and hardware Back do not dismiss
    await fireEvent.press(
      screen.getByTestId("play-update-dialog-updating-scrim", { includeHiddenElements: true }),
    );
    const modal = rendered.container.queryAll((node) => node.type === "Modal")[0];
    await fireEvent(modal!, "requestClose");
    expect(onPostpone).not.toHaveBeenCalled();
    expect(onUpdate).not.toHaveBeenCalled();
    expect(screen.getByTestId("play-update-progress-block")).toBeTruthy();

    // Known 50% progress
    await rendered.rerender(
      <ThemeProvider>
        <PlayUpdateDialog
          onPostpone={onPostpone}
          onUpdate={onUpdate}
          open
          progress={50}
          state="updating"
        />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("play-update-progress-label")).toHaveTextContent(
      "playUpdate.downloadProgressLabel",
    );
    expect(screen.getByTestId("play-update-progress-percent")).toHaveTextContent("50%");
    expect(screen.getByTestId("play-update-progress-fill").props.style.width).toBe("50%");

    // Installing state
    await rendered.rerender(
      <ThemeProvider>
        <PlayUpdateDialog
          installing
          onPostpone={onPostpone}
          onUpdate={onUpdate}
          open
          progress={100}
          state="updating"
        />
      </ThemeProvider>,
    );
    expect(screen.getByText("playUpdate.installingTitle")).toBeTruthy();
    expect(screen.getByTestId("play-update-progress-label")).toHaveTextContent(
      "playUpdate.installing",
    );
    expect(screen.queryByTestId("play-update-progress-percent")).toBeNull();
  });
});
