import { useCalibrationSetup } from "../../hooks/useCalibrationSetup";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { getDefaultAdvancedSnapGrid, clampGridValue } from "../../advanced-grid";
import {
  getCombinedPanelOrder,
  getPreviousCombinedPhase,
  getNextCombinedPhase,
  getVisibleCombinedPanelIds,
  type CombinedCalibrationPhase,
} from "../combined-steps";
import { getActivePanelIssue, getReviewLayoutIssue } from "../../panel-validation";
import {
  getCombinedPanelItems,
  getCombinedPanelRects,
} from "../combined-calibration-state";
import type {
  AdvancedCombinedDraft,
  AdvancedSnapGrid,
  ButtonCalibrationItem,
  ControlPanelId,
  PanelFamily,
  PanelId,
  PanelRect,
} from "../../../../model/types";
import { useQuickPanelStore } from "../../../../store/quick-panel-store";
import { quickPanelSelectors } from "../../../../store/selectors";
import { useSnapSensitivityPreference } from "../../../../store/preferences-storage";
import { useAdvancedPanelCommitGate } from "../../hooks/useAdvancedPanelCommitGate";

export function useCombinedCalibrationScreen() {
  const router = useRouter();
  const { snapSensitivity, setSnapSensitivity } = useSnapSensitivityPreference();
  const {
    advancedCombinedCalibration,
    advancedCombinedDraft,
    errorKey,
    error,
    setError,
    setCombinedScreenshot,
    setCombinedOuterRect,
    confirmCombinedOuterRect,
    setCombinedEnabledControls,
    setCombinedButtons,
    setCombinedPanel,
    acceptCombinedCalibration,
  } = useQuickPanelStore(useShallow(quickPanelSelectors.combinedCalibrationScreen));
  const [phase, setPhase] = useState<CombinedCalibrationPhase>("outer");
  const [grid, setGrid] = useState<AdvancedSnapGrid>(() =>
    advancedCombinedCalibration?.grid ?? { columns: 4, rows: 5 },
  );
  const [leavingDraft, setLeavingDraft] = useState<AdvancedCombinedDraft | null>(null);
  const [leavingPhase, setLeavingPhase] = useState<CombinedCalibrationPhase | null>(null);

  const setup = useCalibrationSetup({
    atStart: phase === "outer",
    screenshot: advancedCombinedDraft?.screenshot ?? null,
    setOuter: setCombinedOuterRect,
    confirm: confirmCombinedOuterRect,
    install: (image, rect) => {
      setCombinedScreenshot(image, rect);
      setGrid(advancedCombinedCalibration?.grid ?? getDefaultAdvancedSnapGrid(rect));
      setLeavingDraft(null);
      setLeavingPhase(null);
      setPhase("outer");
    },
  });

  const draft = advancedCombinedDraft ?? leavingDraft;
  const displayedPhase = advancedCombinedDraft ? phase : leavingPhase ?? phase;
  const panelOrder = getCombinedPanelOrder(
    draft?.enabledControls ?? [],
    draft?.buttons ?? [],
  );
  const panelItems = draft ? getCombinedPanelItems(draft) : [];
  const panels = draft ? getCombinedPanelRects(draft) : null;
  const visiblePanelIds = getVisibleCombinedPanelIds(displayedPhase, panelOrder);
  const activePanelId = panelOrder.includes(displayedPhase as PanelId)
    ? displayedPhase as PanelId
    : null;
  const activePanelFamily: PanelFamily | null = activePanelId
    ? activePanelId.startsWith("button-") ? "button" : "control"
    : null;
  const previousPhase = getPreviousCombinedPhase(displayedPhase, panelOrder);
  const isOuterPhase = displayedPhase === "outer";
  const isControlSelectionPhase = displayedPhase === "controlSelection";
  const isButtonSelectionPhase = displayedPhase === "buttonSelection";
  const isGridPhase = displayedPhase === "grid";
  const isConfirmPhase = displayedPhase === "confirm";
  const activePanelIssue = activePanelId && panels && draft?.outerRect
    ? getActivePanelIssue(activePanelId, visiblePanelIds, panels, draft.outerRect, panelItems)
    : null;
  const reviewIssue = isConfirmPhase && panels && draft?.outerRect
    ? getReviewLayoutIssue(panelItems, panels, draft.outerRect)
    : null;
  const commitPanel = (id: PanelId, rect: PanelRect) => {
    if (
      draft?.enabledControls.includes(id as ControlPanelId) ||
      draft?.buttons.some((button) => button.id === id)
    ) {
      setCombinedPanel(id, rect);
    }
  };
  const {
    beginPanelGesture,
    commitPanelGesture,
    isPanelGesturePending,
  } = useAdvancedPanelCommitGate(activePanelId, commitPanel);

  const goForward = () => {
    if (activePanelId && (isPanelGesturePending || activePanelIssue)) {
      return;
    }
    if (isOuterPhase && !setup.confirmCrop()) return;
    if (isControlSelectionPhase && !draft?.enabledControls.length) {
      setCombinedEnabledControls([]);
      return;
    }
    if (isButtonSelectionPhase && !draft?.buttons.length) {
      setCombinedButtons([]);
      return;
    }
    const next = getNextCombinedPhase(displayedPhase, panelOrder);
    if (next) {
      setError(null);
      setPhase(next);
    }
  };

  const goBack = () => {
    if (!previousPhase) return;
    setError(null);
    setPhase(previousPhase);
  };

  const focusPanel = (panelId: PanelId) => {
    if (!panelOrder.includes(panelId)) return;
    setError(null);
    setPhase(panelId);
  };

  const saveCalibration = () => {
    if (reviewIssue || !advancedCombinedDraft) {
      return;
    }
    if (acceptCombinedCalibration(grid)) {
      setLeavingDraft(advancedCombinedDraft);
      setLeavingPhase(phase);
      router.dismissTo("/customize");
    }
  };

  const updateControls = (ids: ControlPanelId[]) => {
    setCombinedEnabledControls(ids);
  };

  const updateButtons = (buttons: ButtonCalibrationItem[]) => {
    setCombinedButtons(buttons);
  };

  return {
    ...setup,
    advancedDraft: draft,
    activePanelFamily,
    activePanelId,
    activePanelIssue,
    canGoBack: previousPhase !== null,
    error,
    errorKey,
    focusPanel,
    grid,
    goBack,
    goForward,
    isButtonSelectionPhase,
    isConfirmPhase,
    isControlSelectionPhase,
    isGridPhase,
    isOuterPhase,
    panelItems,
    panels,
    phase: displayedPhase,
    reviewIssue,
    saveCalibration,
    setColumns: (columns: number) => setGrid((current) => ({ ...current, columns: clampGridValue(columns) })),
    setRows: (rows: number) => setGrid((current) => ({ ...current, rows: clampGridValue(rows) })),
    setCombinedEnabledControls: updateControls,
    setCombinedButtons: updateButtons,
    setCombinedOuterRect,
    beginPanelGesture,
    commitPanelGesture,
    isPanelGesturePending,
    setSnapSensitivity,
    snapSensitivity,
  };
}
