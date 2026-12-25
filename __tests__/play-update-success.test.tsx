import { UpdateDialogCoordinator } from "@/features/quick-panel/home/play-update/UpdateDialogCoordinator";
import { PlayUpdateDialog } from "@/features/quick-panel/home/play-update/PlayUpdateDialog";
import { hasCompletedPlayUpdate, savePendingPlayUpdate } from "@/features/quick-panel/store/storage";
import { fireEvent, render, screen } from "@testing-library/react-native";

jest.mock("expo-application", () => ({ nativeBuildVersion: "42" }));
jest.mock("@/features/quick-panel/home/play-update/PlayUpdateHost", () => ({ PlayUpdateHost: () => null }));
jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

it("shows success before the announcement until acknowledged", async () => {
  savePendingPlayUpdate(42);
  const first = await render(<UpdateDialogCoordinator />);
  expect(screen.getByText("playUpdate.successTitle")).toBeTruthy();
  expect(screen.queryByText("releaseAnnouncement.v1_7_4.title")).toBeNull();
  await first.unmount();

  await render(<UpdateDialogCoordinator />);
  await fireEvent.press(screen.getByText("playUpdate.successAction"));
  expect(screen.queryByText("playUpdate.successTitle")).toBeNull();
  expect(screen.getByText("releaseAnnouncement.v1_7_4.title")).toBeTruthy();
  expect(hasCompletedPlayUpdate("42")).toBe(false);
});

it("acknowledges success with Android Back", async () => {
  savePendingPlayUpdate(42);
  const rendered = await render(<UpdateDialogCoordinator />);
  const openModal = rendered.container.queryAll(
    (node) => node.type === "Modal" && Boolean(node.props.visible),
  )[0];
  expect(openModal).toBeDefined();
  await fireEvent(openModal!, "requestClose");
  expect(hasCompletedPlayUpdate("42")).toBe(false);
  expect(screen.getByText("releaseAnnouncement.v1_7_4.title")).toBeTruthy();
});

it("does not show success when no tracked update has completed", async () => {
  savePendingPlayUpdate(43);
  await render(<UpdateDialogCoordinator />);
  expect(screen.queryByText("playUpdate.successTitle")).toBeNull();
  expect(screen.getByText("releaseAnnouncement.v1_7_4.title")).toBeTruthy();
});

it("disables offer actions while waiting for Play without showing a spinner", async () => {
  const onUpdate = jest.fn();
  const onPostpone = jest.fn();
  await render(<PlayUpdateDialog open state="offer" progress={null} actionsDisabled onUpdate={onUpdate} onPostpone={onPostpone} />);
  expect(screen.getByRole("button", { name: "playUpdate.update" }).props.accessibilityState.disabled).toBe(true);
  expect(screen.getByRole("button", { name: "playUpdate.notNow" }).props.accessibilityState.disabled).toBe(true);
  await fireEvent.press(screen.getByText("playUpdate.update"));
  await fireEvent.press(screen.getByText("playUpdate.notNow"));
  expect(onUpdate).not.toHaveBeenCalled();
  expect(onPostpone).not.toHaveBeenCalled();
  expect(screen.queryByText("playUpdate.downloading")).toBeNull();
});
