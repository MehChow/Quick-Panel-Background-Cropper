import { useQuickPanelStore } from "../../store/quick-panel-store";
import { CalibrationFlow } from "./CalibrationFlow";
import { CombinedCalibrationScreen } from "./combined/CombinedCalibrationScreen";
import { AdvancedPanelSelection } from "./components/AdvancedPanelSelection";
import { ButtonPanelSelection } from "./components/ButtonPanelSelection";
import { useAdvancedCalibrationScreen } from "./hooks/useAdvancedCalibrationScreen";

export function AdvancedCalibrationScreen() {
  const target = useQuickPanelStore((state) => state.selectedAdvancedTarget);
  return target === "combined" ? <CombinedCalibrationScreen /> : <SingleFamilySetup key={target} />;
}

function SingleFamilySetup() {
  const controller = useAdvancedCalibrationScreen();
  const { advancedDraft, selectedAdvancedTarget, isPanelSelectionPhase, enabledPanels } = controller;
  const target = selectedAdvancedTarget ?? "controls";
  const screenshot = advancedDraft?.screenshot;
  const outerRect = advancedDraft?.outerRect;

  return (
    <CalibrationFlow
      controller={controller}
      target={target}
      emptySelection={isPanelSelectionPhase && !enabledPanels.length}
    >
      {isPanelSelectionPhase && screenshot && outerRect && (
        target === "buttons" ? (
          <ButtonPanelSelection
            buttons={controller.buttons}
            outerRect={outerRect}
            screenshot={screenshot}
            onButtonsChange={controller.setAdvancedButtons}
          />
        ) : (
          <AdvancedPanelSelection
            enabledPanels={controller.controlEnabledPanels}
            outerRect={outerRect}
            screenshot={screenshot}
            onEnabledPanelsChange={controller.setAdvancedEnabledPanels}
          />
        )
      )}
    </CalibrationFlow>
  );
}
