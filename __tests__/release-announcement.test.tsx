import { ReleaseAnnouncementHost } from "@/features/quick-panel/release/ReleaseAnnouncementHost";
import { activeReleaseAnnouncementId } from "@/features/quick-panel/release/ReleaseAnnouncementContent";
import {
  acknowledgeReleaseAnnouncement,
  loadAcknowledgedReleaseAnnouncement,
} from "@/features/quick-panel/store/launch-storage";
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
        ? "• First update note\n• Second update note"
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
    expect(screen.getByText("First update note")).toBeTruthy();
    expect(screen.getByText("Second update note")).toBeTruthy();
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
