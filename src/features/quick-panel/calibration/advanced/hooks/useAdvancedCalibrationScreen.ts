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
  phaseOrder,
  isPanelPhase,
  type AdvancedCalibrationPhase,
} from "../advanced-steps";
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
import { useSnapSensitivityPreference } from "../../../store/storage";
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

  const saveCalibration = () => {
    const draftForSave = currentDraft;
    if (selectedAdvancedTarget !== "buttons" && advancedDraft?.screenshot && advancedDraft.outerRect) {
      setLeavingDraft(advancedDraft);
      setLeavingPhase(phase);
    }
    if (
      draftForSave?.screenshot &&
      draftForSave.outerRect &&
      acceptAdvancedCalibration(grid)
    ) {
      router.dismissTo("/customize");
    }
  };

  const displayedDraft = selectedAdvancedTarget === "buttons" ? advancedButtonsDraft : advancedDraft ?? leavingDraft;
  const displayedPhase = selectedAdvancedTarget === "buttons" || advancedDraft ? phase : leavingPhase ?? phase;
  const enabledPanels = selectedAdvancedTarget === "buttons"
    ? advancedButtonsDraft?.buttons.map((button) => button.id) ?? []
    : advancedPanelPhases.filter((id) => advancedDraft?.enabledPanels.includes(id));
  const panelItems: EditablePanelItem[] = selectedAdvancedTarget === "buttons"
    ? getButtonPanelItems(advancedButtonsDraft?.buttons ?? [])
    : enabledPanels.map((id) => ({
        id,
        label: getPanelLabel(id),
        family: "control",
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
    if (activePanelId && isPanelGesturePending) {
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
    setPhase(nextPhase);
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
    buttons: advancedButtonsDraft?.buttons ?? [],
    controlEnabledPanels: advancedDraft?.enabledPanels ?? [],
    panelItems,
    panels,
    selectedAdvancedTarget,
    enabledPanels,
    errorKey,
    error,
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
