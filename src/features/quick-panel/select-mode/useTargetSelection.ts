import { useRouter } from "expo-router";
import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { useQuickPanelStore } from "../store/quick-panel-store";
import { quickPanelSelectors } from "../store/selectors";
import { getDefaultPreselectedTarget } from "../store/calibration-storage";
import { adjacentTarget } from "./targets";

export function useTargetSelection() {
  const router = useRouter();
  const state = useQuickPanelStore(useShallow(quickPanelSelectors.modeSelectionScreen));
  const [target, setTarget] = useState(
    getDefaultPreselectedTarget(state.lastExportedAdvancedTarget),
  );

  function proceed() {
    const saved = state.selectAdvancedTarget(target);
    router.push(saved ? "/customize" : "/advanced-calibration");
  }

  return {
    target,
    saved: state[target],
    move: (direction: number) => setTarget((current) => adjacentTarget(current, direction)),
    proceed,
    back: () => router.canGoBack() ? router.back() : router.replace("/"),
  };
}
