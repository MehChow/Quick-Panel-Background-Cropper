import { CustomizeScreen } from "@/features/quick-panel/customize/CustomizeScreen";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import { quickPanelSelectors } from "@/features/quick-panel/store/selectors";
import { Redirect } from "expo-router";

export default function CustomizeRoute() {
  const ready = useQuickPanelStore((state) => {
    const target = quickPanelSelectors.activeTarget(state);
    return target && quickPanelSelectors.modeSelectionScreen(state)[target];
  });
  return ready ? <CustomizeScreen /> : <Redirect href="/select-mode" />;
}
