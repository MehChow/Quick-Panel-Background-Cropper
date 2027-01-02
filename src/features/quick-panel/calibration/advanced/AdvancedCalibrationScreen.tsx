import type { AdvancedTarget } from "../../model/types";
import { useQuickPanelStore } from "../../store/quick-panel-store";
import { quickPanelSelectors } from "../../store/selectors";
import { CalibrationFlow } from "./CalibrationFlow";
import { AdvancedPanelSelection } from "./components/AdvancedPanelSelection";
import { ButtonPanelSelection } from "./components/ButtonPanelSelection";
import { useAdvancedCalibrationScreen } from "./hooks/useAdvancedCalibrationScreen";

export function AdvancedCalibrationScreen() {
  const target = useQuickPanelStore(quickPanelSelectors.activeTarget) ?? "controls";
  return <CalibrationScreenContent key={target} target={target} />;
}

interface ContentProps {
  target: AdvancedTarget;
}

function CalibrationScreenContent({ target: routeTarget }: ContentProps) {
  const controller = useAdvancedCalibrationScreen(routeTarget);
  const {
    advancedDraft,
    buttons,
    controlEnabledPanels,
    isButtonSelectionPhase,
    isControlSelectionPhase,
    target,
  } = controller;
  const screenshot = advancedDraft?.screenshot;
  const outerRect = advancedDraft?.outerRect;
  const emptySelection =
    (isControlSelectionPhase && !controlEnabledPanels.length) ||
    (isButtonSelectionPhase && !buttons.length);

  return (
    <CalibrationFlow
      controller={controller}
      emptySelection={emptySelection}
      target={target}
    >
      {screenshot && outerRect && isControlSelectionPhase ? (
        <AdvancedPanelSelection
          enabledPanels={controlEnabledPanels}
          outerRect={outerRect}
          screenshot={screenshot}
          onEnabledPanelsChange={controller.setEnabledControls}
        />
      ) : null}
      {screenshot && outerRect && isButtonSelectionPhase ? (
        <ButtonPanelSelection
          buttons={buttons}
          outerRect={outerRect}
          screenshot={screenshot}
          showEmptySelectionError={Boolean(controller.error)}
          onButtonsChange={controller.setButtons}
        />
      ) : null}
    </CalibrationFlow>
  );
}
