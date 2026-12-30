import { render, screen } from "@testing-library/react-native";
import { AdvancedCalibrationScreen } from "@/features/quick-panel/calibration/advanced/AdvancedCalibrationScreen";

jest.mock("@/data/images", () => ({ images: { tutorialCorrect: "guide" } }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 34, bottom: 24, left: 0, right: 0 }),
}));

const mockUseAdvancedCalibrationScreen = jest.fn();
const mockAdvancedCalibrationControls = jest.fn((_props: unknown) => null);
const mockAdvancedPanelCanvas = jest.fn((_props: unknown) => null);

jest.mock("react-i18next", () => ({
  initReactI18next: { type: "3rdParty", init: jest.fn() },
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

jest.mock("@/features/quick-panel/shared/PanelAlignmentHelpSheet", () => ({
  PanelAlignmentHelpSheet: () => null,
}));

jest.mock("@/features/quick-panel/shared/PanelReviewHelpSheet", () => ({
  PanelReviewHelpSheet: () => null,
}));

jest.mock("@/features/quick-panel/calibration/advanced/AdvancedGridSheet", () => ({
  AdvancedGridSheet: () => null,
}));

jest.mock("@/features/quick-panel/calibration/advanced/components/AdvancedPanelCanvas", () => ({
  AdvancedPanelCanvas: (props: unknown) => mockAdvancedPanelCanvas(props),
}));

jest.mock("@/features/quick-panel/calibration/advanced/components/AdvancedPanelSelection", () => ({
  AdvancedPanelSelection: () => null,
}));

jest.mock("@/features/quick-panel/calibration/advanced/components/ButtonPanelSelection", () => ({
  ButtonPanelSelection: () => null,
}));

jest.mock("@/features/quick-panel/calibration/advanced/components/AdvancedCalibrationLeaveDialog", () => ({
  AdvancedCalibrationLeaveDialog: () => null,
}));

jest.mock("@/features/quick-panel/calibration/advanced/AdvancedCalibrationControls", () => ({
  AdvancedCalibrationControls: (props: unknown) =>
    mockAdvancedCalibrationControls(props),
}));

jest.mock("@/features/quick-panel/calibration/advanced/hooks/useAdvancedCalibrationScreen", () => ({
  useAdvancedCalibrationScreen: () => mockUseAdvancedCalibrationScreen(),
}));

function createScreenState() {
  return {
    activePanelFamily: null,
    activePanelId: null,
    activePanelIssue: null,
    advancedDraft: null,
    beginCrop: jest.fn(),
    beginPanelGesture: jest.fn(),
    buttons: [],
    canGoBack: false,
    closeLeaveDialog: jest.fn(),
    commitCrop: jest.fn(),
    commitPanelGesture: jest.fn(),
    confirmCrop: jest.fn(),
    controlEnabledPanels: [],
    enabledPanels: [],
    error: null,
    errorKey: null,
    focusPanel: jest.fn(),
    goBack: jest.fn(),
    goForward: jest.fn(),
    grid: { columns: 4, rows: 5 },
    importScreenshot: jest.fn(),
    isButtonSelectionPhase: false,
    isConfirmPhase: false,
    isControlSelectionPhase: false,
    isCropping: false,
    isGridPhase: false,
    isImporting: false,
    isLeaveDialogOpen: false,
    isOuterPhase: true,
    isPanelGesturePending: false,
    leaveCalibration: jest.fn(),
    panelItems: [],
    panels: null,
    phase: "outer",
    requestLeaveCalibration: jest.fn(),
    reviewIssue: null,
    saveCalibration: jest.fn(),
    setButtons: jest.fn(),
    setColumns: jest.fn(),
    setEnabledControls: jest.fn(),
    setRows: jest.fn(),
    setSnapSensitivity: jest.fn(),
    snapSensitivity: "balanced" as const,
    target: "controls" as const,
  };
}

describe("AdvancedCalibrationScreen empty state", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAdvancedCalibrationScreen.mockReturnValue(createScreenState());
  });

  it("renders the import footer without showing the canvas import button", async () => {
    await render(<AdvancedCalibrationScreen />);

    expect(screen.getByText("setup.guide")).toBeTruthy();
    expect(screen.getByTestId("advanced-calibration-footer")).toBeTruthy();
    expect(screen.getByText("calibration.chooseFromAlbum")).toBeTruthy();
  });

  it("uses Buttons-specific guidance during Button selection", async () => {
    mockUseAdvancedCalibrationScreen.mockReturnValue({
      ...createScreenState(),
      advancedDraft: {
        outerRect: { height: 400, radius: 0, width: 800, x: 100, y: 200 },
        screenshot: {
          height: 2340,
          uri: "file:///quick-panel.webp",
          width: 1080,
        },
      },
      isButtonSelectionPhase: true,
      isOuterPhase: false,
      phase: "panelSelection",
      target: "buttons",
    });

    await render(<AdvancedCalibrationScreen />);

    expect(
      screen.getByText("advancedCalibration.buttonSelectionSubtitle"),
    ).toBeTruthy();
  });

  it("passes the configured grid to the panel canvas", async () => {
    mockUseAdvancedCalibrationScreen.mockReturnValue({
      ...createScreenState(),
      advancedDraft: {
        outerRect: { height: 400, radius: 0, width: 300, x: 0, y: 0 },
        screenshot: {
          height: 400,
          uri: "file:///quick-panel.webp",
          width: 300,
        },
      },
      isOuterPhase: false,
      panelItems: [
        { id: "buttonBox", label: "Button box", family: "control" },
      ],
      panels: {
        buttonBox: { height: 100, radius: 0, width: 120, x: 10, y: 20 },
      },
      phase: "buttonBox",
    });

    await render(<AdvancedCalibrationScreen />);

    expect(mockAdvancedPanelCanvas.mock.calls[0][0]).toEqual(
      expect.objectContaining({
        grid: { columns: 4, rows: 5 },
        snapSensitivity: "balanced",
      }),
    );
    expect(mockAdvancedPanelCanvas.mock.calls[0][0]).not.toHaveProperty(
      "isGridEnabled",
    );
  });

  it("passes the configured grid to grid controls without a toggle handler", async () => {
    const screenState = {
      ...createScreenState(),
      advancedDraft: {
        outerRect: { height: 400, radius: 0, width: 300, x: 0, y: 0 },
        screenshot: {
          height: 400,
          uri: "file:///quick-panel.webp",
          width: 300,
        },
      },
      isGridPhase: true,
      isOuterPhase: false,
      panelItems: [],
      panels: {},
      phase: "grid",
    };
    mockUseAdvancedCalibrationScreen.mockReturnValue(screenState);

    await render(<AdvancedCalibrationScreen />);

    expect(mockAdvancedCalibrationControls.mock.calls[0][0]).toEqual(
      expect.objectContaining({
        columns: 4,
        rows: 5,
      }),
    );
    expect(mockAdvancedCalibrationControls.mock.calls[0][0])
      .not.toHaveProperty("isGridEnabled");
    expect(mockAdvancedCalibrationControls.mock.calls[0][0])
      .not.toHaveProperty("onGridEnabledChange");
  });

  it("passes snap sensitivity to Controls and Buttons panel phases", async () => {
    const panelState = {
      ...createScreenState(),
      advancedDraft: {
        outerRect: { height: 400, radius: 0, width: 300, x: 0, y: 0 },
        screenshot: {
          height: 400,
          uri: "file:///quick-panel.webp",
          width: 300,
        },
      },
      isOuterPhase: false,
      panelItems: [
        { id: "buttonBox" as const, label: "Button box", family: "control" as const },
      ],
      panels: {
        buttonBox: { height: 100, radius: 0, width: 120, x: 10, y: 20 },
      },
      phase: "buttonBox" as const,
    };
    mockUseAdvancedCalibrationScreen.mockReturnValue(panelState);

    const view = await render(<AdvancedCalibrationScreen />);

    expect(mockAdvancedCalibrationControls.mock.calls[0][0]).toEqual(
      expect.objectContaining({
        isPanelPhase: true,
        onSnapSensitivityChange: panelState.setSnapSensitivity,
        snapSensitivity: "balanced",
      }),
    );
    expect(mockAdvancedPanelCanvas.mock.calls[0][0]).toEqual(
      expect.objectContaining({ snapSensitivity: "balanced" }),
    );

    await view.unmount();
    mockAdvancedCalibrationControls.mockClear();
    mockAdvancedPanelCanvas.mockClear();
    mockUseAdvancedCalibrationScreen.mockReturnValue({
      ...panelState,
      buttons: [
        {
          customIconId: null,
          id: "button-1",
          label: "Wi-Fi",
          rect: { height: 100, radius: 0, width: 100, x: 10, y: 20 },
        },
      ],
      panelItems: [
        { id: "button-1" as const, label: "Wi-Fi", family: "button" as const },
      ],
      panels: {
        "button-1": { height: 100, radius: 0, width: 100, x: 10, y: 20 },
      },
      target: "buttons" as const,
    });

    await render(<AdvancedCalibrationScreen />);

    expect(mockAdvancedCalibrationControls.mock.calls[0][0]).toEqual(
      expect.objectContaining({
        isPanelPhase: true,
        onSnapSensitivityChange: panelState.setSnapSensitivity,
        snapSensitivity: "balanced",
      }),
    );
    expect(mockAdvancedPanelCanvas.mock.calls[0][0]).toEqual(
      expect.objectContaining({ snapSensitivity: "balanced" }),
    );
  });
});
