import { fireEvent, render, screen } from "@testing-library/react-native";
import { CustomizeScreen } from "@/features/quick-panel/customize/CustomizeScreen";
import type { QuickPanelPreset } from "@/features/quick-panel/model/types";

const mockUseCustomizeScreen = jest.fn();
let mockPreparingPreview = false;
const mockUseSequentialExport = jest.fn();
const mockActivePreset = {
  id: "test-controls",
  label: "Test Controls",
  mode: "default",
  width: 100,
  height: 100,
  customizationArea: { x: 0, y: 0, width: 100, height: 100, radius: 0 },
  panels: {},
  visualOrder: [],
  goodLockOrder: [],
} satisfies QuickPanelPreset;

const mockScreenState = {
  activePreset: mockActivePreset,
  exportImages: jest.fn(),
  goToAdvancedCalibration: jest.fn(),
  goToCalibration: jest.fn(),
  image: null,
  isExporting: false,
  isPreviewAdjusting: false,
  isProcessingImage: false,
  pickImage: jest.fn(),
  dismissImportError: jest.fn(),
  refs: {},
  resetFit: jest.fn(),
  canReset: false,
  selectedMode: "default",
  setIsExportSurfaceReady: jest.fn(),
  setIsPreviewAdjusting: jest.fn(),
  setTransform: jest.fn(),
  transform: { scale: 1, x: 0, y: 0 },
};

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 40, bottom: 24, left: 0, right: 0 }),
}));
jest.mock("expo-router", () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }));
jest.mock("react-i18next", () => ({
  initReactI18next: { init: jest.fn(), type: "3rdParty" },
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

jest.mock("@/features/quick-panel/customize/components/ExportSurfaceHost", () => ({
  ExportSurfaceHost: ({ image }: { image: { uri: string } }) => {
    const { View } = jest.requireActual("react-native");
    return <View accessibilityLabel={image.uri} testID="export-surfaces" />;
  },
}));

jest.mock("@/features/quick-panel/customize/components/QuickPanelPreview", () => ({
  QuickPanelPreview: ({ previewUri }: { previewUri: string }) => {
    const { View } = jest.requireActual("react-native");
    return <View accessibilityLabel={previewUri} testID="quick-panel-preview" />;
  },
}));

jest.mock("@/features/quick-panel/customize/hooks/useCustomizeScreen", () => ({
  useCustomizeScreen: () => mockUseCustomizeScreen(),
}));

jest.mock("@/features/quick-panel/customize/hooks/useCustomizePreviewImage", () => ({
  useCustomizePreviewImage: () => ({
    isPreparingPreview: mockPreparingPreview,
    previewUri: "file:///preview.png",
  }),
}));

jest.mock("@/features/quick-panel/customize/hooks/useSequentialExport", () => ({
  useSequentialExport: () => mockUseSequentialExport(),
}));

describe("CustomizeScreen", () => {
  beforeEach(() => {
    mockUseCustomizeScreen.mockReturnValue(mockScreenState);
    mockUseSequentialExport.mockReturnValue({
      activePanel: null,
      activeToken: null,
      exportRef: { current: null },
      markIdentifierReady: jest.fn(),
      markImageReady: jest.fn(),
      startExport: jest.fn(),
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
    mockPreparingPreview = false;
  });

  it.each(["controls", "buttons", "combined"])("uses the active %s layout on P1", async (selectedAdvancedTarget) => {
    mockUseCustomizeScreen.mockReturnValue({ ...mockScreenState, selectedAdvancedTarget });
    await render(<CustomizeScreen />);
    expect(screen.getByText("mode." + selectedAdvancedTarget)).toBeTruthy();
    await fireEvent.press(screen.getByText("customize.chooseImage"));
    expect(mockScreenState.pickImage).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole("link"));
    expect(mockScreenState.goToAdvancedCalibration).toHaveBeenCalledTimes(1);
  });

  it("keeps the photo tile but removes actions while preparing the first photo", async () => {
    mockUseCustomizeScreen.mockReturnValue({ ...mockScreenState, isProcessingImage: true });
    await render(<CustomizeScreen />);
    expect(screen.getByTestId("photo-tile")).toBeTruthy();
    expect(screen.getByText("customize.preparingPhoto")).toBeTruthy();
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByText("customize.exportPngs")).toBeNull();
  });

  it.each(["unableToOpenImagePicker", "imagePickerRestartRequired", "unableToProcessImage"])(
    "offers both F4 outcomes for %s with the prior preview still mounted", async (key) => {
      mockUseCustomizeScreen.mockReturnValue({ ...mockScreenState,
        image: { uri: "old", width: 1024, height: 768 }, errorKey: "errors." + key });
      await render(<CustomizeScreen />);
      expect(screen.getByTestId("quick-panel-preview", { includeHiddenElements: true })).toBeTruthy();
      expect(screen.getByText("customize.replacementFailed")).toBeTruthy();
      await fireEvent.press(screen.getByText("customize.keepCurrent"));
      expect(mockScreenState.dismissImportError).toHaveBeenCalledTimes(1);
      expect(mockScreenState.resetFit).not.toHaveBeenCalled();
      await fireEvent.press(screen.getByText("customize.tryAnother"));
      expect(mockScreenState.pickImage).toHaveBeenCalledTimes(1);
    },
  );

  it("does not mount the larger image while its proxy is being prepared", async () => {
    mockPreparingPreview = true;
    mockUseCustomizeScreen.mockReturnValue({ ...mockScreenState, image: { uri: "file:///working.jpg", width: 2048, height: 3072 } });
    await render(<CustomizeScreen />);
    expect(screen.queryByTestId("quick-panel-preview")).toBeNull();
    expect(screen.getByTestId("preparing-image-preview")).toBeTruthy();
  });

  it("shows a real import failure without requiring an existing image", async () => {
    mockUseCustomizeScreen.mockReturnValue({ ...mockScreenState, errorKey: "errors.unableToProcessImage" });
    await render(<CustomizeScreen />);
    expect(screen.getByText("errors.unableToProcessImage")).toBeTruthy();
  });

  it("opens localized image-placement help from the header", async () => {
    await render(<CustomizeScreen />);
    await fireEvent.press(
      screen.getByLabelText("customize.imagePlacementHelpButton"),
    );
    expect(screen.getByText("customize.imagePlacementHelpTitle")).toBeTruthy();
  });

  it("uses the proxy only for preview while export keeps the original URI", async () => {
    mockUseCustomizeScreen.mockReturnValue({
      ...mockScreenState,
      image: {
        height: 1080,
        uri: "file:///normalized-original.png",
        width: 1920,
      },
      isExporting: true,
    });
    mockUseSequentialExport.mockReturnValue({
      activePanel: {
        id: "button-1",
        label: "Wi-Fi",
        fileName: "01-wi-fi.png",
        family: "button",
        rect: { x: 0, y: 0, width: 50, height: 50, radius: 0 },
      },
      activeToken: { panelId: "button-1", runId: 1 },
      exportRef: { current: null },
      markIdentifierReady: jest.fn(),
      markImageReady: jest.fn(),
      startExport: jest.fn(),
    });

    await render(<CustomizeScreen />);

    expect(screen.getByTestId("quick-panel-preview").props.accessibilityLabel).toBe(
      "file:///preview.png",
    );
    expect(screen.getByTestId("export-surfaces").props.accessibilityLabel).toBe(
      "file:///normalized-original.png",
    );
  });

  it("exports immediately from either tab after rapid identifier content switches", async () => {
    const startExport = jest.fn();
    const buttonsPreset: QuickPanelPreset = {
      ...mockActivePreset,
      id: "buttons-export-tabs",
      mode: "advanced",
      panels: {
        "button-1": {
          id: "button-1",
          label: "Wi-Fi",
          fileName: "01-wi-fi.png",
          family: "button",
          rect: { x: 0, y: 0, width: 100, height: 50, radius: 0 },
          buttonIdentifier: {
            columnSpan: 2,
            rowSpan: 1,
            iconName: "wifi",
            referenceCellSize: 50,
          },
        },
      },
      visualOrder: ["button-1"],
      goodLockOrder: ["button-1"],
    };
    mockUseCustomizeScreen.mockReturnValue({
      ...mockScreenState,
      activePreset: buttonsPreset,
      image: { uri: "file:///working.png", width: 1920, height: 1080 },
      selectedAdvancedTarget: "buttons",
    });
    mockUseSequentialExport.mockReturnValue({
      activePanel: null,
      activeToken: null,
      exportRef: { current: null },
      markIdentifierReady: jest.fn(),
      markImageReady: jest.fn(),
      startExport,
    });

    await render(<CustomizeScreen />);
    await fireEvent.press(screen.getByTestId("button-adjustment-identifier-tab"));
    await fireEvent.press(screen.getByTestId("button-content-none"));
    await fireEvent.press(screen.getByTestId("button-content-icon"));
    await fireEvent.press(screen.getByText("customize.exportPngs"));
    expect(startExport).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByTestId("button-adjustment-image-tab"));
    await fireEvent.press(screen.getByText("customize.exportPngs"));
    expect(startExport).toHaveBeenCalledTimes(2);
  });
});
