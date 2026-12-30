import { advancedPanelPhases, phaseOrder } from "../advanced-steps";
import type {
  ButtonCalibrationItem,
  ControlPanelId,
  PanelId,
} from "../../../model/types";

export type CombinedCalibrationPhase =
  | "outer"
  | "controlSelection"
  | "buttonSelection"
  | "grid"
  | PanelId
  | "confirm";

export function getCombinedPanelOrder(
  enabledControls: ControlPanelId[],
  buttons: ButtonCalibrationItem[],
): PanelId[] {
  return [
    ...advancedPanelPhases.filter((id) => enabledControls.includes(id)),
    ...buttons.map((button) => button.id),
  ];
}

export function getCombinedPhaseOrder(
  enabledControls: ControlPanelId[],
  buttons: ButtonCalibrationItem[],
): CombinedCalibrationPhase[] {
  return getCombinedPhaseOrderFromPanelOrder(
    getCombinedPanelOrder(enabledControls, buttons),
  );
}

export function getNextCombinedPhase(
  phase: CombinedCalibrationPhase,
  panelOrder: PanelId[],
): CombinedCalibrationPhase | null {
  const order = getCombinedPhaseOrderFromPanelOrder(panelOrder);
  const index = order.indexOf(phase);
  return order[index + 1] ?? null;
}

export function getPreviousCombinedPhase(
  phase: CombinedCalibrationPhase,
  panelOrder: PanelId[],
): CombinedCalibrationPhase | null {
  const order = getCombinedPhaseOrderFromPanelOrder(panelOrder);
  const index = order.indexOf(phase);
  return order[index - 1] ?? null;
}

export function getVisibleCombinedPanelIds(
  phase: CombinedCalibrationPhase,
  panelOrder: PanelId[],
): PanelId[] {
  if (["outer", "controlSelection", "buttonSelection", "grid"].includes(phase)) {
    return [];
  }
  if (phase === "confirm") {
    return panelOrder;
  }
  const index = panelOrder.indexOf(phase as PanelId);
  return index < 0 ? [] : panelOrder.slice(0, index + 1);
}

function getCombinedPhaseOrderFromPanelOrder(
  panelOrder: PanelId[],
): CombinedCalibrationPhase[] {
  return phaseOrder("combined", panelOrder) as CombinedCalibrationPhase[];
}
