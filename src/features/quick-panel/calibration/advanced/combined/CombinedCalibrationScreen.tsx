import { CalibrationFlow } from "../CalibrationFlow";
import { CombinedSelectionStep } from "./CombinedSelectionStep";
import { useCombinedCalibrationScreen } from "./hooks/useCombinedCalibrationScreen";

export function CombinedCalibrationScreen() {
  const controller = useCombinedCalibrationScreen();
  const { advancedDraft, isControlSelectionPhase, isButtonSelectionPhase } = controller;
  const emptySelection = (isControlSelectionPhase && !advancedDraft?.enabledControls.length)
    || (isButtonSelectionPhase && !advancedDraft?.buttons.length);

  return (
    <CalibrationFlow controller={controller} target="combined" emptySelection={emptySelection}>
      {advancedDraft && (isControlSelectionPhase || isButtonSelectionPhase) && (
        <CombinedSelectionStep
          draft={advancedDraft}
          isButtonSelectionPhase={isButtonSelectionPhase}
          isControlSelectionPhase={isControlSelectionPhase}
          onButtonsChange={controller.setCombinedButtons}
          onControlsChange={controller.setCombinedEnabledControls}
        />
      )}
    </CalibrationFlow>
  );
}
