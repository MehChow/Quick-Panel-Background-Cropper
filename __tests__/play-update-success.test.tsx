import { UpdateDialogCoordinator } from "@/features/quick-panel/home/play-update/UpdateDialogCoordinator";
import { PlayUpdateDialog } from "@/features/quick-panel/home/play-update/PlayUpdateDialog";
import { hasCompletedPlayUpdate, savePendingPlayUpdate } from "@/features/quick-panel/store/storage";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Modal } from "react-native";

jest.mock("expo-application", () => ({ nativeBuildVersion: "42" }));
jest.mock("@/features/quick-panel/home/play-update/PlayUpdateHost", () => ({ PlayUpdateHost: () => null }));
jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

it("shows success before the announcement until acknowledged", () => {
  savePendingPlayUpdate(42);
  const first = render(<UpdateDialogCoordinator />);
  expect(screen.getByText("playUpdate.successTitle")).toBeTruthy();
  expect(screen.queryByText("releaseAnnouncement.v1_7_4.title")).toBeNull();
  first.unmount();

  render(<UpdateDialogCoordinator />);
  fireEvent.press(screen.getByText("playUpdate.successAction"));
  expect(screen.queryByText("playUpdate.successTitle")).toBeNull();
  expect(screen.getByText("releaseAnnouncement.v1_7_4.title")).toBeTruthy();
  expect(hasCompletedPlayUpdate("42")).toBe(false);
});

it("acknowledges success with Android Back", () => {
  savePendingPlayUpdate(42);
  const rendered = render(<UpdateDialogCoordinator />);
  const openModal = rendered.UNSAFE_getAllByType(Modal).find(modal => modal.props.visible);
  expect(openModal).toBeDefined();
  fireEvent(openModal!, "requestClose");
  expect(hasCompletedPlayUpdate("42")).toBe(false);
  expect(screen.getByText("releaseAnnouncement.v1_7_4.title")).toBeTruthy();
});

it("does not show success when no tracked update has completed", () => {
  savePendingPlayUpdate(43);
  render(<UpdateDialogCoordinator />);
  expect(screen.queryByText("playUpdate.successTitle")).toBeNull();
  expect(screen.getByText("releaseAnnouncement.v1_7_4.title")).toBeTruthy();
});

it("disables offer actions while waiting for Play without showing a spinner", () => {
  const onUpdate = jest.fn();
  const onPostpone = jest.fn();
  render(<PlayUpdateDialog open state="offer" progress={null} actionsDisabled onUpdate={onUpdate} onPostpone={onPostpone} />);
  expect(screen.getByRole("button", { name: "playUpdate.update" }).props.accessibilityState.disabled).toBe(true);
  expect(screen.getByRole("button", { name: "playUpdate.notNow" }).props.accessibilityState.disabled).toBe(true);
  fireEvent.press(screen.getByText("playUpdate.update"));
  fireEvent.press(screen.getByText("playUpdate.notNow"));
  expect(onUpdate).not.toHaveBeenCalled();
  expect(onPostpone).not.toHaveBeenCalled();
  expect(screen.queryByText("playUpdate.downloading")).toBeNull();
});
