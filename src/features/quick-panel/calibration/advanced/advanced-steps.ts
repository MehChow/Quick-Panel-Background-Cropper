import type { AdvancedTarget, ControlPanelId, PanelId } from "../../model/types";

export type CalibrationStep =
  | "import"
  | "outer"
  | "controls"
  | "buttons"
  | "grid"
  | "alignment"
  | "confirm";

export type CalibrationPhase =
  | "outer"
  | "panelSelection"
  | "controlSelection"
  | "buttonSelection"
  | "grid"
  | PanelId
  | "confirm";

export const advancedPanelPhases: ControlPanelId[] = [
  "buttonBox",
  "brightness",
  "volume",
  "mediaPlayer",
];

const nonPanelPhases = new Set<string>([
  "outer",
  "panelSelection",
  "controlSelection",
  "buttonSelection",
  "grid",
  "confirm",
]);

export function isPanelPhase(phase: CalibrationPhase): phase is PanelId {
  return typeof phase === "string" && !nonPanelPhases.has(phase);
}

export function getVisiblePanelIds(
  phase: CalibrationPhase,
  enabledPanels: PanelId[],
): PanelId[] {
  if (phase === "confirm") {
    return enabledPanels;
  }
  if (!isPanelPhase(phase)) {
    return [];
  }
  const index = enabledPanels.indexOf(phase);
  return index < 0 ? [] : enabledPanels.slice(0, index + 1);
}

export function calibrationSteps(target: AdvancedTarget): CalibrationStep[] {
  const families: CalibrationStep[] =
    target === "combined" ? ["controls", "buttons"] : [target];
  return ["import", "outer", ...families, "grid", "alignment", "confirm"];
}

export function calibrationStep(
  target: AdvancedTarget,
  phase: CalibrationPhase,
  hasImage: boolean,
): CalibrationStep {
  if (!hasImage) return "import";
  if (phase === "controlSelection") return "controls";
  if (phase === "buttonSelection") return "buttons";
  if (phase === "panelSelection") return target === "buttons" ? "buttons" : "controls";
  return isPanelPhase(phase) ? "alignment" : phase;
}

// The picker owns the import → outer transition. Each alignment panel is a
// separate navigation stop, but shares the same step in the header.
export function phaseOrder(
  target: AdvancedTarget,
  panelOrder: PanelId[],
): CalibrationPhase[] {
  return calibrationSteps(target).flatMap<CalibrationPhase>((step) => {
    if (step === "import") return [];
    if (step === "alignment") return panelOrder;
    if (step === "controls") return target === "combined" ? "controlSelection" : "panelSelection";
    if (step === "buttons") return target === "combined" ? "buttonSelection" : "panelSelection";
    return step;
  });
}

export function getNextCalibrationPhase(
  target: AdvancedTarget,
  phase: CalibrationPhase,
  panelOrder: PanelId[],
): CalibrationPhase | null {
  const order = phaseOrder(target, panelOrder);
  const index = order.indexOf(phase);
  return index >= 0 ? (order[index + 1] ?? null) : null;
}

export function getPreviousCalibrationPhase(
  target: AdvancedTarget,
  phase: CalibrationPhase,
  panelOrder: PanelId[],
): CalibrationPhase | null {
  const order = phaseOrder(target, panelOrder);
  const index = order.indexOf(phase);
  return index > 0 ? (order[index - 1] ?? null) : null;
}
