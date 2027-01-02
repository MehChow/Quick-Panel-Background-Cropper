import { ReleaseAnnouncementHost } from "@/features/quick-panel/release/ReleaseAnnouncementHost";
import {
  activeReleaseAnnouncement,
  activeReleaseAnnouncementId,
  parseReleaseAnnouncementSections,
} from "@/features/quick-panel/release/ReleaseAnnouncementContent";
import {
  acknowledgeReleaseAnnouncement,
  loadAcknowledgedReleaseAnnouncement,
} from "@/features/quick-panel/store/launch-storage";
import {
  applyDevStorageFixture,
  inspectAndPrepareStartupStorage,
  resetStorageRuntimeForTests,
} from "@/features/quick-panel/store/startup-storage";
import { darkTheme, lightTheme, ThemeProvider } from "@/theme";
import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ComponentProps } from "react";
import { Appearance, View } from "react-native";

jest.mock("expo-application", () => ({
  nativeApplicationVersion: "2.0.0",
  nativeBuildVersion: "30000060",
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

jest.mock("expo-image", () => {
  const { View: MockImage } = jest.requireActual("react-native");

  return {
    Image: (props: ComponentProps<typeof View>) => <MockImage {...props} />,
  };
});

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) =>
      key === "releaseAnnouncement.v2_0.body"
        ? "New\n• First update note\n• Second update note\n\nRemoved\n• Old mode"
        : key,
  }),
}));

interface MmkvTestGlobal {
  __mmkvStore?: Map<string, boolean | string>;
}

beforeEach(() => {
  jest.spyOn(Appearance, "getColorScheme").mockReturnValue("dark");
  (globalThis as typeof globalThis & MmkvTestGlobal).__mmkvStore?.delete(
    "quick-panel.acknowledged-release-announcement",
  );
});

describe("release announcement", () => {
  it.each([true, false])(
    "only carries an unacknowledged 1.x note to later highlights (direct upgrade: %s)",
    async (upgrade) => {
      applyDevStorageFixture(upgrade ? { legacyEntries: { old: "1" } } : {});
      expect(inspectAndPrepareStartupStorage().status).toBe("ready");
      const launch = () => render(
        <ThemeProvider>
          <ReleaseAnnouncementHost />
        </ThemeProvider>,
      );
      const id = jest.replaceProperty(activeReleaseAnnouncement, "id", "later-highlights");
      const body = jest.replaceProperty(activeReleaseAnnouncement, "bodyKey", "later.body");
      try {
        const first = await launch();
        expect(screen.getByText("later.body")).toBeTruthy();
        expect(screen.queryByText("First update note")).toBeNull();
        expect(screen.queryAllByText("resetUpgrade.note")).toHaveLength(upgrade ? 1 : 0);
        await first.unmount();

        resetStorageRuntimeForTests();
        id.replaceValue("replacement-highlights");
        const next = await launch();
        expect(screen.queryAllByText("resetUpgrade.note")).toHaveLength(upgrade ? 1 : 0);
        await fireEvent.press(screen.getByTestId("release-announcement-action"));
        expect(loadAcknowledgedReleaseAnnouncement()).toBe("replacement-highlights");
        await next.unmount();

        id.replaceValue("another-release");
        await launch();
        expect(screen.getByText("later.body")).toBeTruthy();
        expect(screen.queryByText("resetUpgrade.note")).toBeNull();
      } finally {
        id.restore();
        body.restore();
      }
    },
  );

  it("shows the new announcement after acknowledging the previous release", async () => {
    acknowledgeReleaseAnnouncement(
      "v1.7.4-large-image-custom-icons-announcement",
    );

    await render(
      <ThemeProvider>
        <ReleaseAnnouncementHost />
      </ThemeProvider>,
    );

    expect(screen.getByText("releaseAnnouncement.v2_0.title")).toBeTruthy();
    expect(screen.getByText("v2.0.0")).toBeTruthy();
    expect(screen.getByText("New")).toBeTruthy();
    expect(screen.getByText("First update note")).toBeTruthy();
    expect(screen.getByText("Second update note")).toBeTruthy();
    expect(screen.getByText("Removed")).toBeTruthy();
    expect(screen.getByText("Old mode")).toBeTruthy();
    expect(screen.getByTestId("release-upgrade-note-card")).toBeTruthy();
    expect(screen.getByTestId("release-upgrade-note-title")).toHaveTextContent(
      "resetUpgrade.noteTitle",
    );
    expect(screen.getByTestId("release-upgrade-note")).toHaveTextContent(
      "resetUpgrade.note",
    );
  });

  it("parses sectioned, flat-bullet, and plain-paragraph release notes cleanly", () => {
    expect(
      parseReleaseAnnouncementSections(
        "New\n• Item A\n• Item B\n\nRemoved\n• Item C",
      ),
    ).toEqual([
      { heading: "New", items: ["Item A", "Item B"] },
      { heading: "Removed", items: ["Item C"] },
    ]);
    expect(parseReleaseAnnouncementSections("• Only A\n• Only B")).toEqual([
      { items: ["Only A", "Only B"] },
    ]);
    expect(parseReleaseAnnouncementSections("Single paragraph")).toEqual([
      { heading: "Single paragraph", items: [] },
    ]);
  });

  it("shows an unacknowledged announcement on @/components/ui and dismisses it", async () => {
    await render(
      <ThemeProvider>
        <ReleaseAnnouncementHost />
      </ThemeProvider>,
    );

    const dialog = screen.getByTestId("release-announcement-dialog");
    expect(dialog.props.style.backgroundColor).toBe(darkTheme.colors.surface);
    expect(screen.getByText("releaseAnnouncement.v2_0.title")).toBeTruthy();
    expect(screen.getByTestId("release-announcement-list")).toBeTruthy();
    expect(screen.queryByTestId("release-announcement-media-wrapper")).toBeNull();
    expect(screen.queryByTestId("release-announcement-media")).toBeNull();

    await fireEvent.press(screen.getByTestId("release-announcement-action"));

    expect(loadAcknowledgedReleaseAnnouncement()).toBe(activeReleaseAnnouncementId);
    expect(screen.queryByText("releaseAnnouncement.v2_0.title")).toBeNull();
  });

  it("adapts announcement colors to Light theme", async () => {
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue("light");

    await render(
      <ThemeProvider>
        <ReleaseAnnouncementHost />
      </ThemeProvider>,
    );

    const dialog = screen.getByTestId("release-announcement-dialog");
    expect(dialog.props.style.backgroundColor).toBe(lightTheme.colors.surface);
    expect(dialog.props.style.borderColor).toBe(lightTheme.colors.border);
  });

  it("does not show an already acknowledged announcement", async () => {
    acknowledgeReleaseAnnouncement(activeReleaseAnnouncementId);

    await render(
      <ThemeProvider>
        <ReleaseAnnouncementHost />
      </ThemeProvider>,
    );

    expect(screen.queryByText("releaseAnnouncement.v2_0.title")).toBeNull();
  });

  it("acknowledges when the dialog is dismissed by the platform", async () => {
    const rendered = await render(
      <ThemeProvider>
        <ReleaseAnnouncementHost />
      </ThemeProvider>,
    );

    const modal = rendered.container.queryAll((node) => node.type === "Modal")[0];
    expect(modal).toBeDefined();
    await fireEvent(modal, "requestClose");

    expect(loadAcknowledgedReleaseAnnouncement()).toBe(activeReleaseAnnouncementId);
  });
});
