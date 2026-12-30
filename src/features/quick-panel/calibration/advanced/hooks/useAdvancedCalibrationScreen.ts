import { useCalibrationSetup } from "./useCalibrationSetup";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import {
  clampGridValue,
  getDefaultAdvancedSnapGrid,
} from "../advanced-grid";
import { getButtonPanelItems, getButtonPanelRects } from "../buttons-geometry";
import {
  advancedPanelPhases,
  getVisiblePanelIds,
  phaseOrder,
  isPanelPhase,
  type AdvancedCalibrationPhase,
} from "../advanced-steps";
import { getActivePanelIssue, getReviewLayoutIssue } from "../panel-validation";
import { controlPanelIcons } from "../../../model/control-icons";
import type {
  AdvancedCalibrationDraft,
  AdvancedSnapGrid,
  ButtonPanelId,
  ButtonCalibrationItem,
  ControlPanelId,
  EditablePanelItem,
  PanelId,
  PanelRect,
  PanelRects,
} from "../../../model/types";
import { getPanelLabel } from "../../../model/i18n";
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
    advancedDraft,
    advancedButtonsDraft,
    selectedAdvancedTarget,
    errorKey,
    error,
    setError,
    setAdvancedScreenshot,
    setAdvancedOuterRect,
    confirmAdvancedOuterRect,
    setAdvancedEnabledPanels,
    setAdvancedPanel,
    setAdvancedButtons,
    setAdvancedButtonPanel,
    acceptAdvancedCalibration,
  } = useQuickPanelStore(useShallow(quickPanelSelectors.advancedCalibrationScreen));
  const savedCalibration = selectedAdvancedTarget === "buttons"
    ? advancedButtonsCalibration
    : advancedCalibration;
  const [phase, setPhase] = useState<AdvancedCalibrationPhase>("outer");
  const [grid, setGrid] = useState<AdvancedSnapGrid>(() =>
    savedCalibration?.grid ?? { columns: 4, rows: 5 }
  );
  const [leavingDraft, setLeavingDraft] = useState<AdvancedCalibrationDraft | null>(null);
  const [leavingPhase, setLeavingPhase] = useState<AdvancedCalibrationPhase | null>(null);

  const currentDraft = selectedAdvancedTarget === "buttons" ? advancedButtonsDraft : advancedDraft;
  const setup = useCalibrationSetup({
    atStart: phase === "outer",
    screenshot: currentDraft?.screenshot ?? null,
    setOuter: setAdvancedOuterRect,
    confirm: confirmAdvancedOuterRect,
    install: (image, rect) => {
      setAdvancedScreenshot(image, rect);
      setGrid(savedCalibration?.grid ?? getDefaultAdvancedSnapGrid(rect));
      setLeavingDraft(null);
      setLeavingPhase(null);
      setPhase("outer");
    },
  });

  const displayedDraft = selectedAdvancedTarget === "buttons" ? advancedButtonsDraft : advancedDraft ?? leavingDraft;
  const displayedPhase = selectedAdvancedTarget === "buttons" || advancedDraft ? phase : leavingPhase ?? phase;
  const enabledControls = advancedPanelPhases.filter((id) => advancedDraft?.enabledPanels.includes(id));
  const enabledPanels: PanelId[] = selectedAdvancedTarget === "buttons"
    ? advancedButtonsDraft?.buttons.map((button) => button.id) ?? []
    : enabledControls;
  const panelItems: EditablePanelItem[] = selectedAdvancedTarget === "buttons"
    ? getButtonPanelItems(advancedButtonsDraft?.buttons ?? [])
    : enabledControls.map((id) => ({
        id,
        label: getPanelLabel(id),
        family: "control",
        iconName: controlPanelIcons[id],
      }));
  const panels: PanelRects | null = selectedAdvancedTarget === "buttons"
    ? getButtonPanelRects(advancedButtonsDraft?.buttons ?? [])
    : advancedDraft?.panels ?? null;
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
    const draftForSave = currentDraft;
    if (reviewIssue || !draftForSave?.screenshot || !draftForSave.outerRect) {
      return;
    }
    if (acceptAdvancedCalibration(grid)) {
      if (selectedAdvancedTarget !== "buttons" && advancedDraft?.screenshot && advancedDraft.outerRect) {
        setLeavingDraft(advancedDraft);
        setLeavingPhase(phase);
      }
      router.dismissTo("/customize");
    }
  };

  const commitPanel = (id: PanelId, rect: PanelRect) => {
    if (
      selectedAdvancedTarget === "buttons" &&
      advancedButtonsDraft?.buttons.some((button) => button.id === id)
    ) {
      setAdvancedButtonPanel(id as ButtonPanelId, rect);
      return;
    }
    if (advancedDraft?.enabledPanels.includes(id as ControlPanelId)) {
      setAdvancedPanel(id as ControlPanelId, rect);
    }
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
      if (selectedAdvancedTarget === "buttons") setAdvancedButtons([]);
      else setAdvancedEnabledPanels([]);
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
    setAdvancedEnabledPanels(nextPanels);
    if (isPanelPhase(displayedPhase) && !nextPanels.some((id) => id === displayedPhase)) {
      setPhase("panelSelection");
    }
  };

  const updateButtons = (buttons: ButtonCalibrationItem[]) => {
    setAdvancedButtons(buttons);
    if (isPanelPhase(displayedPhase) && !buttons.some((button) => button.id === displayedPhase)) {
      setPhase("panelSelection");
    }
  };

  return {
    ...setup,
    advancedDraft: displayedDraft,
    activePanelId,
    activePanelIssue,
    buttons: advancedButtonsDraft?.buttons ?? [],
    controlEnabledPanels: advancedDraft?.enabledPanels ?? [],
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
    setAdvancedOuterRect,
    setSnapSensitivity,
    snapSensitivity,
  };
}
