import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { isTransformAtFit } from "../../model/image-placement";
import { useQuickPanelStore } from "../../store/quick-panel-store";
import { quickPanelSelectors } from "../../store/selectors";
import { useCustomizeActions } from "./useCustomizeActions";

export function useCustomizeScreen() {
  const [isPreviewAdjusting, setIsPreviewAdjusting] = useState(false);
  const {
    selectedAdvancedTarget,
    activePreset,
    image,
    transform,
    setTransform,
    exports,
    isExporting,
    isProcessingImage,
    errorKey,
    error,
    goToAdvancedCalibration,
  } =
    useQuickPanelStore(useShallow(quickPanelSelectors.customizeScreen));
  const { pickImage, resetFit } = useCustomizeActions();
  const canReset = image
    ? !isTransformAtFit(transform, image, activePreset)
    : false;

  return {
    selectedAdvancedTarget,
    activePreset,
    image,
    transform,
    setTransform,
    exports,
    isExporting,
    isProcessingImage,
    errorKey,
    error,
    isPreviewAdjusting,
    setIsPreviewAdjusting,
    dismissImportError: () => useQuickPanelStore.setState({ errorKey: null }),
    pickImage,
    resetFit,
    canReset,
    goToAdvancedCalibration,
  };
}
