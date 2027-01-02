import { useRouter } from "expo-router";
import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import type { SnapSensitivity } from "../../../model/snap-sensitivity";
import type {
  ActiveCalibrationDraft,
  AdvancedSnapGrid,
  AdvancedTarget,
  ButtonCalibrationItem,
  ControlPanelId,
  EditablePanelItem,
  PanelFamily,
  PanelId,
  PanelRect,
  PanelRects,
} from "../../../model/types";
import {
  getDraftPanelItems,
  getDraftPanelOrder,
  getDraftPanelRects,
} from "../../../store/calibration-draft";
import { useSnapSensitivityPreference } from "../../../store/preferences-storage";
import { useQuickPanelStore } from "../../../store/quick-panel-store";
import { quickPanelSelectors } from "../../../store/selectors";
import { clampGridValue, getDefaultAdvancedSnapGrid } from "../advanced-grid";
import {
  getNextCalibrationPhase,
  getPreviousCalibrationPhase,
  getVisiblePanelIds,
  isPanelPhase,
  type CalibrationPhase,
} from "../advanced-steps";
import {
  getActivePanelIssue,
  getReviewLayoutIssue,
  type AlignmentPanelIssue,
} from "../panel-validation";
import {
  useAdvancedPanelCommitGate,
  type AdvancedPanelCommitGate,
} from "./useAdvancedPanelCommitGate";
import { useCalibrationSetup } from "./useCalibrationSetup";

export interface AdvancedCalibrationController extends AdvancedPanelCommitGate {
  activePanelFamily: PanelFamily | null;
  activePanelId: PanelId | null;
  activePanelIssue: AlignmentPanelIssue | null;
  advancedDraft: ActiveCalibrationDraft | null;
  beginCrop: (token: number) => void;
  buttons: ButtonCalibrationItem[];
  canGoBack: boolean;
  closeLeaveDialog: () => void;
  commitCrop: (token: number, rect: PanelRect) => void;
  confirmCrop: () => boolean;
  controlEnabledPanels: ControlPanelId[];
  enabledPanels: PanelId[];
  error: string | null;
  errorKey: string | null;
  focusPanel: (panelId: PanelId) => void;
  goBack: () => void;
  goForward: () => void;
  grid: AdvancedSnapGrid;
  importScreenshot: () => Promise<void>;
  isButtonSelectionPhase: boolean;
  isConfirmPhase: boolean;
  isControlSelectionPhase: boolean;
  isCropping: boolean;
  isGridPhase: boolean;
  isImporting: boolean;
  isLeaveDialogOpen: boolean;
  isOuterPhase: boolean;
  leaveCalibration: () => void;
  panelItems: EditablePanelItem[];
  panels: PanelRects | null;
  phase: CalibrationPhase;
  requestLeaveCalibration: () => boolean;
  reviewIssue: AlignmentPanelIssue | null;
  saveCalibration: () => void;
  setButtons: (buttons: ButtonCalibrationItem[]) => void;
  setColumns: (columns: number) => void;
  setEnabledControls: (enabledControls: ControlPanelId[]) => void;
  setRows: (rows: number) => void;
  setSnapSensitivity: (sensitivity: SnapSensitivity) => void;
  snapSensitivity: SnapSensitivity;
  target: AdvancedTarget;
}

export function useAdvancedCalibrationScreen(
  targetOverride?: AdvancedTarget,
): AdvancedCalibrationController {
  const router = useRouter();
  const { snapSensitivity, setSnapSensitivity } = useSnapSensitivityPreference();
  const {
    advancedCalibration,
    advancedButtonsCalibration,
    advancedCombinedCalibration,
    calibrationDraft,
    selectedAdvancedTarget,
    errorKey,
    error,
    setError,
    setScreenshot,
    setOuterRect,
    confirmOuterRect,
    setEnabledControls,
    setButtons,
    setPanel,
    acceptCalibration,
  } = useQuickPanelStore(useShallow(quickPanelSelectors.advancedCalibrationScreen));

  const target: AdvancedTarget =
    targetOverride ?? selectedAdvancedTarget ?? "controls";
  const savedCalibration =
    target === "combined"
      ? advancedCombinedCalibration
      : target === "buttons"
        ? advancedButtonsCalibration
        : advancedCalibration;

  const [phase, setPhase] = useState<CalibrationPhase>("outer");
  const [reportedOverlap, setReportedOverlap] = useState<PanelId | null>(null);
  const [grid, setGrid] = useState<AdvancedSnapGrid>(
    () => savedCalibration?.grid ?? { columns: 4, rows: 5 },
  );
  const [leavingDraft, setLeavingDraft] = useState<ActiveCalibrationDraft | null>(null);
  const [leavingPhase, setLeavingPhase] = useState<CalibrationPhase | null>(null);

  const currentDraft = calibrationDraft?.target === target ? calibrationDraft : null;
  const setup = useCalibrationSetup({
    atStart: phase === "outer",
    screenshot: currentDraft?.screenshot ?? null,
    setOuter: setOuterRect,
    confirm: confirmOuterRect,
    install: (image, rect) => {
      setScreenshot(image, rect);
      setGrid(savedCalibration?.grid ?? getDefaultAdvancedSnapGrid(rect));
      setLeavingDraft(null);
      setLeavingPhase(null);
      setPhase("outer");
    },
  });

  const stableLeavingDraft = leavingDraft?.target === target ? leavingDraft : null;
  const displayedDraft = currentDraft ?? stableLeavingDraft;
  const displayedPhase = currentDraft
    ? phase
    : stableLeavingDraft
      ? (leavingPhase ?? phase)
      : phase;
  const enabledPanels: PanelId[] = displayedDraft
    ? getDraftPanelOrder(displayedDraft)
    : [];
  const panelItems = displayedDraft ? getDraftPanelItems(displayedDraft) : [];
  const panels = displayedDraft ? getDraftPanelRects(displayedDraft) : null;
  const previousPhase = getPreviousCalibrationPhase(target, displayedPhase, enabledPanels);
  const nextPhase = getNextCalibrationPhase(target, displayedPhase, enabledPanels);
  const isOuterPhase = displayedPhase === "outer";
  const isControlSelectionPhase =
    displayedPhase === "controlSelection" ||
    (target === "controls" && displayedPhase === "panelSelection");
  const isButtonSelectionPhase =
    displayedPhase === "buttonSelection" ||
    (target === "buttons" && displayedPhase === "panelSelection");
  const isGridPhase = displayedPhase === "grid";
  const isConfirmPhase = displayedPhase === "confirm";
  const activePanelId: PanelId | null =
    isPanelPhase(displayedPhase) && enabledPanels.includes(displayedPhase)
      ? displayedPhase
      : null;
  const activePanelFamily: PanelFamily | null = activePanelId
    ? activePanelId.startsWith("button-")
      ? "button"
      : "control"
    : null;
  const visiblePanelIds = getVisiblePanelIds(displayedPhase, enabledPanels);
  const controlEnabledPanels: ControlPanelId[] =
    displayedDraft && displayedDraft.target !== "buttons"
      ? displayedDraft.enabledControls
      : [];
  const buttons: ButtonCalibrationItem[] =
    displayedDraft && displayedDraft.target !== "controls"
      ? displayedDraft.buttons
      : [];

  const blockingIssue =
    activePanelId && panels && displayedDraft?.outerRect
      ? getActivePanelIssue(
          activePanelId,
          visiblePanelIds,
          panels,
          displayedDraft.outerRect,
          panelItems,
        )
      : null;
  // Next validates every placement. Only show overlap feedback for a rejected one.
  const activePanelIssue =
    blockingIssue?.kind === "overlap" && reportedOverlap !== blockingIssue.panelId
      ? null
      : blockingIssue;
  const reviewIssue =
    isConfirmPhase && panels && displayedDraft?.outerRect
      ? getReviewLayoutIssue(panelItems, panels, displayedDraft.outerRect)
      : null;

  const commitPanel = (id: PanelId, rect: PanelRect) => {
    const previous = panels?.[id];
    // A tap can finalize a gesture without moving any edge.
    if (previous && (
      previous.x !== rect.x || previous.y !== rect.y ||
      previous.width !== rect.width || previous.height !== rect.height
    )) {
      setReportedOverlap(null);
    }
    setPanel(id, rect);
  };
  const {
    beginPanelGesture,
    commitPanelGesture,
    isPanelGesturePending,
  } = useAdvancedPanelCommitGate(activePanelId, commitPanel);

  const saveCalibration = () => {
    if (reviewIssue || !currentDraft?.screenshot || !currentDraft.outerRect) {
      return;
    }
    if (acceptCalibration(grid)) {
      setLeavingDraft(currentDraft);
      setLeavingPhase(phase);
      router.dismissTo("/customize");
    }
  };

  const goBack = () => {
    if (!previousPhase) {
      return;
    }
    setReportedOverlap(null);
    setError(null);
    setPhase(previousPhase);
  };

  const goForward = () => {
    if (activePanelId && isPanelGesturePending) return;
    if (blockingIssue) {
      if (blockingIssue.kind === "overlap") setReportedOverlap(blockingIssue.panelId);
      return;
    }
    if (isOuterPhase && !setup.confirmCrop()) {
      return;
    }
    if (isControlSelectionPhase && controlEnabledPanels.length === 0) {
      setEnabledControls([]);
      return;
    }
    if (isButtonSelectionPhase && buttons.length === 0) {
      setButtons([]);
      return;
    }
    if (!nextPhase) {
      return;
    }
    setError(null);
    setPhase(nextPhase);
  };

  const focusPanel = (panelId: PanelId) => {
    if (!enabledPanels.includes(panelId)) {
      return;
    }
    setReportedOverlap(reviewIssue?.kind === "overlap" ? panelId : null);
    setError(null);
    setPhase(panelId);
  };

  const updateEnabledControls = (nextControls: ControlPanelId[]) => {
    setEnabledControls(nextControls);
    if (
      isPanelPhase(displayedPhase) &&
      !displayedPhase.startsWith("button-") &&
      !nextControls.some((id) => id === displayedPhase)
    ) {
      setPhase(target === "combined" ? "controlSelection" : "panelSelection");
    }
  };

  const updateButtons = (nextButtons: ButtonCalibrationItem[]) => {
    setButtons(nextButtons);
    if (
      isPanelPhase(displayedPhase) &&
      displayedPhase.startsWith("button-") &&
      !nextButtons.some((button) => button.id === displayedPhase)
    ) {
      setPhase(target === "combined" ? "buttonSelection" : "panelSelection");
    }
  };

  return {
    ...setup,
    activePanelFamily,
    activePanelId,
    activePanelIssue,
    advancedDraft: displayedDraft,
    beginPanelGesture,
    buttons,
    canGoBack: previousPhase !== null,
    commitPanelGesture,
    controlEnabledPanels,
    enabledPanels,
    error,
    errorKey,
    focusPanel,
    goBack,
    goForward,
    grid,
    isButtonSelectionPhase,
    isConfirmPhase,
    isControlSelectionPhase,
    isGridPhase,
    isOuterPhase,
    isPanelGesturePending,
    panelItems,
    panels,
    phase: displayedPhase,
    reviewIssue,
    saveCalibration,
    setButtons: updateButtons,
    setColumns: (columns: number) =>
      setGrid((current) => ({ ...current, columns: clampGridValue(columns) })),
    setEnabledControls: updateEnabledControls,
    setRows: (rows: number) =>
      setGrid((current) => ({ ...current, rows: clampGridValue(rows) })),
    setSnapSensitivity,
    snapSensitivity,
    target,
  };
}
