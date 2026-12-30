import {
  calibrationStep,
  calibrationSteps,
  getNextCalibrationPhase,
  getPreviousCalibrationPhase,
  getVisiblePanelIds,
  isPanelPhase,
  phaseOrder,
} from "@/features/quick-panel/calibration/advanced/advanced-steps";
import type { PanelId } from "@/features/quick-panel/model/types";

const combinedPanelOrder: PanelId[] = ["buttonBox", "volume", "button-1", "button-2"];

describe("unified calibration step and phase sequence", () => {
  it("defines six consecutive steps for single-family targets and seven for Combined", () => {
    expect(calibrationSteps("controls")).toEqual([
      "import",
      "outer",
      "controls",
      "grid",
      "alignment",
      "confirm",
    ]);
    expect(calibrationSteps("buttons")).toEqual([
      "import",
      "outer",
      "buttons",
      "grid",
      "alignment",
      "confirm",
    ]);
    expect(calibrationSteps("combined")).toEqual([
      "import",
      "outer",
      "controls",
      "buttons",
      "grid",
      "alignment",
      "confirm",
    ]);
  });

  it("orders setup, selection, grid, panels, and confirmation phases per target", () => {
    expect(phaseOrder("controls", ["buttonBox", "volume"])).toEqual([
      "outer",
      "panelSelection",
      "grid",
      "buttonBox",
      "volume",
      "confirm",
    ]);
    expect(phaseOrder("buttons", ["button-1", "button-2"])).toEqual([
      "outer",
      "panelSelection",
      "grid",
      "button-1",
      "button-2",
      "confirm",
    ]);
    expect(phaseOrder("combined", combinedPanelOrder)).toEqual([
      "outer",
      "controlSelection",
      "buttonSelection",
      "grid",
      "buttonBox",
      "volume",
      "button-1",
      "button-2",
      "confirm",
    ]);
  });

  it("moves forward and backward through the deterministic phase order", () => {
    expect(getNextCalibrationPhase("combined", "grid", combinedPanelOrder)).toBe("buttonBox");
    expect(getPreviousCalibrationPhase("combined", "button-1", combinedPanelOrder)).toBe("volume");
    expect(getPreviousCalibrationPhase("combined", "outer", combinedPanelOrder)).toBeNull();
    expect(getNextCalibrationPhase("combined", "confirm", combinedPanelOrder)).toBeNull();
    expect(getNextCalibrationPhase("controls", "outer", ["buttonBox"])).toBe("panelSelection");
    expect(getPreviousCalibrationPhase("buttons", "grid", ["button-1"])).toBe("panelSelection");
  });

  it("identifies panel phases and exposes completed panels plus the active panel only", () => {
    for (const nonPanel of [
      "outer",
      "panelSelection",
      "controlSelection",
      "buttonSelection",
      "grid",
      "confirm",
    ] as const) {
      expect(isPanelPhase(nonPanel)).toBe(false);
    }
    expect(isPanelPhase("buttonBox")).toBe(true);
    expect(isPanelPhase("button-1")).toBe(true);

    expect(getVisiblePanelIds("controlSelection", combinedPanelOrder)).toEqual([]);
    expect(getVisiblePanelIds("buttonSelection", combinedPanelOrder)).toEqual([]);
    expect(getVisiblePanelIds("button-1", combinedPanelOrder)).toEqual([
      "buttonBox",
      "volume",
      "button-1",
    ]);
    expect(getVisiblePanelIds("volume", combinedPanelOrder)).toEqual([
      "buttonBox",
      "volume",
    ]);
    expect(getVisiblePanelIds("confirm", combinedPanelOrder)).toEqual(combinedPanelOrder);
    expect(getVisiblePanelIds("mediaPlayer", combinedPanelOrder)).toEqual([]);
  });

  it("maps phases back to step identifiers across all three targets", () => {
    expect(calibrationStep("controls", "outer", false)).toBe("import");
    expect(calibrationStep("controls", "panelSelection", true)).toBe("controls");
    expect(calibrationStep("buttons", "panelSelection", true)).toBe("buttons");
    expect(calibrationStep("combined", "controlSelection", true)).toBe("controls");
    expect(calibrationStep("combined", "buttonSelection", true)).toBe("buttons");
    expect(calibrationStep("combined", "button-1", true)).toBe("alignment");
    expect(calibrationStep("combined", "confirm", true)).toBe("confirm");
  });
});
