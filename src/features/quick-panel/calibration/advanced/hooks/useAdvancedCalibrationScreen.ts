import { useCalibrationSetup } from "./useCalibrationSetup";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import {
  clampGridValue,
  getDefaultAdvancedSnapGrid,
} from "../advanced-grid";
import {
  getVisiblePanelIds,
  phaseOrder,
  isPanelPhase,
  type AdvancedCalibrationPhase,
} from "../advanced-steps";
import { getActivePanelIssue, getReviewLayoutIssue } from "../panel-validation";
import type {
  ActiveCalibrationDraft,
  AdvancedSnapGrid,
  ButtonCalibrationItem,
  ControlPanelId,
  PanelId,
  PanelRect,
} from "../../../model/types";
import {
  getDraftPanelItems,
  getDraftPanelOrder,
  getDraftPanelRects,
} from "../../../store/calibration-draft";
import { useQuickPanelStore } from "../../../store/quick-panel-store";
import { quickPanelSelectors } from "../../../store/selectors";
import { useSnapSensitivityPreference } from "../../../store/preferences-storage";
import { useAdvancedPanelCommitGate } from "./useAdvancedPanelCommitGate";

export function useAdvancedCalibrationScreen() {
  const router = useRouter();
  const { snapSensitivity, setSnapSensitivity } = useSnapSensitivityPreference();
  const {
    advancedCalibration,
    advancedButtonsCalibration,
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
  const target = selectedAdvancedTarget === "buttons" ? "buttons" : "controls";
  const savedCalibration = target === "buttons"
    ? advancedButtonsCalibration
    : advancedCalibration;
  const [phase, setPhase] = useState<AdvancedCalibrationPhase>("outer");
  const [grid, setGrid] = useState<AdvancedSnapGrid>(() =>
    savedCalibration?.grid ?? { columns: 4, rows: 5 },
  );
  const [leavingDraft, setLeavingDraft] = useState<ActiveCalibrationDraft | null>(null);
  const [leavingPhase, setLeavingPhase] = useState<AdvancedCalibrationPhase | null>(null);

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

  const displayedDraft = target === "buttons" ? currentDraft : currentDraft ?? leavingDraft;
  const displayedPhase = target === "buttons" || currentDraft ? phase : leavingPhase ?? phase;
  const enabledPanels: PanelId[] = displayedDraft ? getDraftPanelOrder(displayedDraft) : [];
  const panelItems = displayedDraft ? getDraftPanelItems(displayedDraft) : [];
  const panels = displayedDraft ? getDraftPanelRects(displayedDraft) : null;
  const order = phaseOrder(selectedAdvancedTarget ?? "controls", enabledPanels) as AdvancedCalibrationPhase[];
  const index = order.indexOf(displayedPhase);
  const previousPhase = order[index - 1] ?? null;
  const nextPhase = order[index + 1];
  const activePanelId: PanelId | null = isPanelPhase(displayedPhase)
    ? displayedPhase
    : null;
  const visiblePanelIds = getVisiblePanelIds(displayedPhase, enabledPanels);
  const activePanelIssue = activePanelId && panels && displayedDraft?.outerRect
    ? getActivePanelIssue(activePanelId, visiblePanelIds, panels, displayedDraft.outerRect, panelItems)
    : null;
  const reviewIssue = displayedPhase === "confirm" && panels && displayedDraft?.outerRect
    ? getReviewLayoutIssue(panelItems, panels, displayedDraft.outerRect)
    : null;

  const saveCalibration = () => {
    if (reviewIssue || !currentDraft?.screenshot || !currentDraft.outerRect) {
      return;
    }
    if (acceptCalibration(grid)) {
      if (currentDraft.target === "controls") {
        setLeavingDraft(currentDraft);
        setLeavingPhase(phase);
      }
      router.dismissTo("/customize");
    }
  };

  const commitPanel = (id: PanelId, rect: PanelRect) => {
    setPanel(id, rect);
  };
  const {
    beginPanelGesture,
    commitPanelGesture,
    isPanelGesturePending,
  } = useAdvancedPanelCommitGate(activePanelId, commitPanel);

  const goBack = () => {
    if (!previousPhase) {
      return;
    }
    setError(null);
    setPhase(previousPhase);
  };

  const goForward = () => {
    if (activePanelId && (isPanelGesturePending || activePanelIssue)) {
      return;
    }
    if (displayedPhase === "outer" && !setup.confirmCrop()) return;
    if (displayedPhase === "panelSelection" && enabledPanels.length === 0) {
      if (target === "buttons") setButtons([]);
      else setEnabledControls([]);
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
    setError(null);
    setPhase(panelId);
  };

  const updateEnabledPanels = (nextPanels: ControlPanelId[]) => {
    setEnabledControls(nextPanels);
    if (isPanelPhase(displayedPhase) && !nextPanels.some((id) => id === displayedPhase)) {
      setPhase("panelSelection");
    }
  };

  const updateButtons = (buttons: ButtonCalibrationItem[]) => {
    setButtons(buttons);
    if (isPanelPhase(displayedPhase) && !buttons.some((button) => button.id === displayedPhase)) {
      setPhase("panelSelection");
    }
  };

  return {
    ...setup,
    advancedDraft: displayedDraft,
    activePanelId,
    activePanelIssue,
    buttons: displayedDraft?.target === "buttons" ? displayedDraft.buttons : [],
    controlEnabledPanels: displayedDraft?.target === "controls" ? displayedDraft.enabledControls : [],
    panelItems,
    panels,
    reviewIssue,
    selectedAdvancedTarget,
    enabledPanels,
    errorKey,
    error,
    focusPanel,
    grid,
    phase: displayedPhase,
    canGoBack: previousPhase !== null,
    decrementColumns: () => setGrid((current) => ({ ...current, columns: Math.max(1, current.columns - 1) })),
    decrementRows: () => setGrid((current) => ({ ...current, rows: Math.max(1, current.rows - 1) })),
    goBack,
    goForward,
    beginPanelGesture,
    commitPanelGesture,
    isPanelGesturePending,
    incrementColumns: () => setGrid((current) => ({ ...current, columns: Math.min(8, current.columns + 1) })),
    incrementRows: () => setGrid((current) => ({ ...current, rows: Math.min(8, current.rows + 1) })),
    isConfirmPhase: displayedPhase === "confirm",
    isGridPhase: displayedPhase === "grid",
    isOuterPhase: displayedPhase === "outer",
    isPanelSelectionPhase: displayedPhase === "panelSelection",
    saveCalibration,
    setColumns: (columns: number) =>
      setGrid((current) => ({ ...current, columns: clampGridValue(columns) })),
    setRows: (rows: number) =>
      setGrid((current) => ({ ...current, rows: clampGridValue(rows) })),
    setAdvancedEnabledPanels: updateEnabledPanels,
    setAdvancedButtons: updateButtons,
    setAdvancedOuterRect: setOuterRect,
    setSnapSensitivity,
    snapSensitivity,
  };
}
