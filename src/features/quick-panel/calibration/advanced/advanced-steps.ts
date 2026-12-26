import type { AdvancedTarget, ControlPanelId, PanelId } from "../../model/types";

export type AdvancedCalibrationPhase =
  | "outer"
  | "panelSelection"
  | "grid"
  | PanelId
  | "confirm";

export const advancedPanelPhases: ControlPanelId[] = [
  "buttonBox",
  "brightness",
  "volume",
  "mediaPlayer",
];

export function isPanelPhase(
  phase: AdvancedCalibrationPhase,
): phase is PanelId {
  return typeof phase === "string" &&
    !["outer", "panelSelection", "grid", "confirm"].includes(phase);
}

export function getVisiblePanelIds(
  phase: AdvancedCalibrationPhase,
  enabledPanels: PanelId[],
): PanelId[] {
  if (phase === "outer" || phase === "panelSelection" || phase === "grid") {
    return [];
  }
  if (phase === "confirm") {
    return enabledPanels;
  }
  const index = enabledPanels.indexOf(phase);
  return enabledPanels.slice(0, index + 1);
}

export type CalibrationStep =
  | "import" | "outer" | "controls" | "buttons" | "grid" | "alignment" | "confirm";

export function calibrationSteps(target: AdvancedTarget): CalibrationStep[] {
  const families: CalibrationStep[] = target === "combined" ? ["controls", "buttons"] : [target];
  return ["import", "outer", ...families, "grid", "alignment", "confirm"];
}

export type CalibrationPhase = AdvancedCalibrationPhase | "controlSelection" | "buttonSelection";

export function calibrationStep(target: AdvancedTarget, phase: CalibrationPhase, hasImage: boolean): CalibrationStep {
  if (!hasImage) return "import";
  if (phase === "controlSelection") return "controls";
  if (phase === "buttonSelection") return "buttons";
  if (phase === "panelSelection") return target === "buttons" ? "buttons" : "controls";
  return isPanelPhase(phase) ? "alignment" : phase;
}

// The picker owns the import → outer transition. Each alignment panel is a
// separate navigation stop, but shares the same step in the header.
export function phaseOrder(target: AdvancedTarget, panelOrder: PanelId[]): CalibrationPhase[] {
  return calibrationSteps(target).flatMap<CalibrationPhase>((step) => {
    if (step === "import") return [];
    if (step === "alignment") return panelOrder;
    if (step === "controls") return target === "combined" ? "controlSelection" : "panelSelection";
    if (step === "buttons") return target === "combined" ? "buttonSelection" : "panelSelection";
    return step;
  });
}
