import { AdvancedCalibrationScreen } from "@/features/quick-panel/calibration/advanced/AdvancedCalibrationScreen";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import { quickPanelSelectors } from "@/features/quick-panel/store/selectors";
import { Redirect } from "expo-router";

export default function CalibrationRoute() {
  const target = useQuickPanelStore(quickPanelSelectors.activeTarget);
  return target ? <AdvancedCalibrationScreen /> : <Redirect href="/select-mode" />;
}
