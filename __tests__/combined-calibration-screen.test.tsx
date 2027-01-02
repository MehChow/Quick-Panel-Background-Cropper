import { render, screen, within } from "@testing-library/react-native";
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
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock("@/features/quick-panel/calibration/advanced/hooks/useAdvancedCalibrationScreen", () => ({
  useAdvancedCalibrationScreen: () => mockUseAdvancedCalibrationScreen(),
}));

const createScreenState = () => ({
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
  target: "combined" as const,
});

jest.mock("@/features/quick-panel/calibration/advanced/components/AdvancedPanelSelection", () => ({
  AdvancedPanelSelection: () => null,
}));

jest.mock("@/features/quick-panel/calibration/advanced/components/ButtonPanelSelection", () => ({
  ButtonPanelSelection: () => null,
}));

jest.mock("@/features/quick-panel/calibration/advanced/components/AdvancedPanelCanvas", () => ({
  AdvancedPanelCanvas: (props: unknown) => mockAdvancedPanelCanvas(props),
}));

jest.mock("@/features/quick-panel/calibration/advanced/AdvancedCalibrationControls", () => ({
  AdvancedCalibrationControls: (props: unknown) => mockAdvancedCalibrationControls(props),
}));

jest.mock("@/features/quick-panel/calibration/advanced/components/AdvancedCalibrationLeaveDialog", () => ({
  AdvancedCalibrationLeaveDialog: () => null,
}));

jest.mock("@/features/quick-panel/calibration/advanced/AdvancedGridSheet", () => ({
  AdvancedGridSheet: () => null,
}));

jest.mock("@/features/quick-panel/shared/PanelAlignmentHelpSheet", () => ({
  PanelAlignmentHelpSheet: () => null,
}));

jest.mock("@/features/quick-panel/shared/PanelReviewHelpSheet", () => ({
  PanelReviewHelpSheet: () => null,
}));

describe("AdvancedCalibrationScreen (combined target)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAdvancedCalibrationScreen.mockReturnValue(createScreenState());
  });

  it("pins the import action alongside the initial instructions", async () => {
    await render(<AdvancedCalibrationScreen />);
    expect(screen.getByText("setup.importTitle")).toBeTruthy();
    const footer = screen.getByTestId("advanced-calibration-footer");
    expect(within(footer).getByText("calibration.chooseFromAlbum")).toBeTruthy();
    expect(screen.getByText("setup.importBody")).toBeTruthy();
  });

  it("passes snap sensitivity to the panel footer and canvas", async () => {
    const state = {
      ...createScreenState(),
      advancedDraft: {
        target: "combined" as const,
        buttons: [],
        controlPanels: null,
        enabledControls: ["buttonBox" as const],
        outerRect: { height: 400, radius: 0, width: 300, x: 0, y: 0 },
        screenshot: { height: 400, uri: "file:///quick-panel.webp", width: 300 },
      },
      activePanelFamily: "control" as const,
      activePanelId: "buttonBox" as const,
      controlEnabledPanels: ["buttonBox" as const],
      enabledPanels: ["buttonBox" as const],
      isOuterPhase: false,
      panelItems: [
        { id: "buttonBox" as const, label: "Button box", family: "control" as const },
      ],
      panels: {
        buttonBox: { height: 100, radius: 0, width: 120, x: 10, y: 20 },
      },
      phase: "buttonBox" as const,
    };
    mockUseAdvancedCalibrationScreen.mockReturnValue(state);

    await render(<AdvancedCalibrationScreen />);

    expect(mockAdvancedCalibrationControls.mock.calls[0][0]).toEqual(
      expect.objectContaining({
        isPanelPhase: true,
        onSnapSensitivityChange: state.setSnapSensitivity,
        snapSensitivity: "balanced",
      }),
    );
    expect(mockAdvancedPanelCanvas.mock.calls[0][0]).toEqual(
      expect.objectContaining({ snapSensitivity: "balanced" }),
    );
  });

  it("hides snap strength during Combined review", async () => {
    mockUseAdvancedCalibrationScreen.mockReturnValue({
      ...createScreenState(),
      advancedDraft: {
        target: "combined" as const,
        buttons: [],
        controlPanels: null,
        enabledControls: ["buttonBox" as const],
        outerRect: { height: 400, radius: 0, width: 300, x: 0, y: 0 },
        screenshot: { height: 400, uri: "file:///quick-panel.webp", width: 300 },
      },
      controlEnabledPanels: ["buttonBox" as const],
      enabledPanels: ["buttonBox" as const],
      isConfirmPhase: true,
      isOuterPhase: false,
      panelItems: [
        { id: "buttonBox" as const, label: "Button box", family: "control" as const },
      ],
      panels: {
        buttonBox: { height: 100, radius: 0, width: 120, x: 10, y: 20 },
      },
      phase: "confirm" as const,
    });

    await render(<AdvancedCalibrationScreen />);

    expect(mockAdvancedCalibrationControls.mock.calls[0][0]).toEqual(
      expect.objectContaining({ isPanelPhase: false }),
    );
  });
});
