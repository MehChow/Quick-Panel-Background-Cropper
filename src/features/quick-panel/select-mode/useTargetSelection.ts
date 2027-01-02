import { useRouter } from "expo-router";
import { useShallow } from "zustand/react/shallow";
import { useQuickPanelStore } from "../store/quick-panel-store";
import { quickPanelSelectors } from "../store/selectors";
import { getDefaultPreselectedTarget } from "../store/calibration-storage";
import { targetAt } from "./targets";
import { useTargetCarousel } from "./useTargetCarousel";

export function useTargetSelection() {
  const router = useRouter();
  const state = useQuickPanelStore(useShallow(quickPanelSelectors.modeSelectionScreen));
  const { target, destination, move, ...carousel } = useTargetCarousel(
    getDefaultPreselectedTarget(state.lastExportedAdvancedTarget),
  );

  function proceed() {
    // A quick Continue after release should follow the incoming card.
    const saved = state.selectAdvancedTarget(targetAt(destination.get()));
    router.push(saved ? "/customize" : "/advanced-calibration");
  }

  return {
    target,
    saved: state[target],
    move,
    carousel,
    proceed,
    back: () => router.canGoBack() ? router.back() : router.replace("/"),
  };
}
