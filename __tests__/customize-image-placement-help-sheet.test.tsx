import { CustomizeImagePlacementHelpSheet } from "@/features/quick-panel/customize/components/CustomizeImagePlacementHelpSheet";
import { fireEvent, render, screen } from "@testing-library/react-native";


jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 40, bottom: 24, left: 0, right: 0 }),
}));
jest.mock("expo-router", () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }));
jest.mock("react-i18next", () => ({
  initReactI18next: { init: jest.fn(), type: "3rdParty" },
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe("CustomizeImagePlacementHelpSheet", () => {
  it("explains the full placement area in a separate paragraph", async () => {
    const onClose = jest.fn();
    await render(<CustomizeImagePlacementHelpSheet onClose={onClose} />);
    for (const key of ["squareExport", "hiddenTop", "visibleSlice", "hiddenBottom"]) {
      expect(screen.getByText("customize." + key)).toBeTruthy();
    }
    await fireEvent.press(screen.getByText("mode.gotIt"));
    expect(onClose).toHaveBeenCalledTimes(1);

    expect(screen.getByText("customize.imagePlacementHelpBody")).toBeTruthy();
    expect(
      screen.getByText("customize.imagePlacementBoundaryHelp"),
    ).toBeTruthy();
  });
});
