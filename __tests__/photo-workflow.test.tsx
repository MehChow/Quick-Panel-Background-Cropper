import { CustomizeScreen } from "@/features/quick-panel/customize/CustomizeScreen";
import { pickImageFromLibrary } from "@/features/quick-panel/image-import/pick-image-from-library";
import { saveCalibrations } from "@/features/quick-panel/store/calibration-storage";
import { useQuickPanelStore as store } from "@/features/quick-panel/store/quick-panel-store";
import { resetStorageRuntimeForTests } from "@/features/quick-panel/store/startup-storage";
import { ThemeProvider } from "@/theme";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { GestureHandlerRootView, State } from "react-native-gesture-handler";
import {
  fireGestureHandler,
  getByGestureTestId,
} from "react-native-gesture-handler/jest-utils";
import { Appearance, Dimensions } from "react-native";
import i18n from "../i18next/i18next";
import { reusedThreeTargetCalibrations } from "../test-fixtures/qpbc-baseline-fixtures";

const mockPush = jest.fn();
jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush, back: jest.fn() }) }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 36, bottom: 24, left: 0, right: 0 }),
}));
jest.mock("@/features/quick-panel/image-import/pick-image-from-library", () => ({
  pickImageFromLibrary: jest.fn(),
}));
jest.mock("@/features/quick-panel/customize/components/QuickPanelPreview", () => ({
  QuickPanelPreview: jest.requireActual("react-native").View,
}));
jest.mock("@/features/quick-panel/customize/hooks/useSequentialExport", () => ({
  useSequentialExport: () => ({ startExport: jest.fn() }),
}));

const windowSize = Dimensions.get("window");
const current = { uri: "file:///first.png", width: 970, height: 840 };
const replacement = { uri: "file:///next.png", width: 800, height: 950 };
const press = (key: string) => fireEvent.press(screen.getByText(i18n.t("customize." + key)));

beforeEach(() => {
  resetStorageRuntimeForTests();
  saveCalibrations(reusedThreeTargetCalibrations);
  store.getState().hydrateFromStorage();
  jest.mocked(pickImageFromLibrary).mockReset();
});
afterEach(() => {
  Dimensions.set({ window: windowSize });
  jest.restoreAllMocks();
});

it.each([
  ["controls", "en", 390, 844, "dark"],
  ["buttons", "es", 320, 568, "light"],
  ["combined", "zh", 600, 960, "dark"],
] as const)("retains the saved %s edit on cancellation, failed decode and retry", async (target, locale, width, height, scheme) => {
  Dimensions.set({ window: { ...windowSize, width, height } });
  jest.spyOn(Appearance, "getColorScheme").mockReturnValue(scheme);
  await i18n.changeLanguage(locale);
  expect(store.getState().selectAdvancedTarget(target)).toBe(true);
  jest.mocked(pickImageFromLibrary)
    .mockResolvedValueOnce(current)
    .mockResolvedValueOnce(null)
    .mockRejectedValueOnce(new Error("out of memory"))
    .mockRejectedValueOnce(new Error("errors.imagePickerRestartRequired"))
    .mockResolvedValueOnce(replacement);
  await render(
    <GestureHandlerRootView>
      <ThemeProvider>
        <CustomizeScreen />
      </ThemeProvider>
    </GestureHandlerRootView>,
  );
  expect(screen.getByText(i18n.t("mode." + target))).toBeTruthy();
  expect(screen.getByTestId("photo-tile")).toHaveStyle({ width: 180, height: 184 });
  await press("chooseImage");
  const fit = store.getState().transform;
  await act(() => store.getState().setTransform({ ...fit, scale: fit.scale * 2 }));
  const placed = store.getState().transform;
  expect(placed).not.toEqual(fit);
  if (target === "controls") {
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.queryByRole("adjustable")).toBeNull();
  } else {
    expect(screen.getByText("78%")).toBeTruthy();
    const slider = screen.getByTestId("button-panel-opacity-slider");
    await act(() => slider.props.onLayout({ nativeEvent: { layout: { width: 324 } } }));
    await act(async () => {
      fireGestureHandler(getByGestureTestId("button-panel-opacity-slider-gesture"), [
        { state: State.BEGAN, x: 108 },
        { state: State.ACTIVE, x: 108 },
        { state: State.END, x: 108 },
      ]);
    });
    expect(screen.getByText("32%")).toBeTruthy();
    await press("identifiersTab");
    expect(screen.getByText(i18n.t("customize.exportPngs"))).toBeTruthy();
    await press("buttonAdjustmentImageTab");
  }
  await press("chooseAnotherImage");
  expect(store.getState().transform).toBe(placed);
  await press("chooseAnotherImage");
  await press("keepCurrent");
  expect(store.getState().image).toBe(current);
  expect(store.getState().transform).toBe(placed);
  expect(store.getState().errorKey).toBeNull();
  await press("resetPosition");
  expect(store.getState().transform).toEqual(fit);
  await press("chooseAnotherImage");
  expect(screen.getByText(i18n.t("errors.imagePickerRestartRequired"))).toBeTruthy();
  await press("tryAnother");
  expect(pickImageFromLibrary).toHaveBeenCalledTimes(5);
  expect(store.getState().image).toBe(replacement);
  if (target !== "controls") expect(screen.getByText("32%")).toBeTruthy();
});
