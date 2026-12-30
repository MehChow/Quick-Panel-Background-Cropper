import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { useOwnedImageCache } from "../../cache/useOwnedImageCache";
import { useImageImport } from "../../image-import/useImageImport";
import { isTransformAtFit } from "../../model/image-placement";
import { useQuickPanelStore } from "../../store/quick-panel-store";
import { quickPanelSelectors } from "../../store/selectors";

export function useCustomizeScreen() {
  const [isPreviewAdjusting, setIsPreviewAdjusting] = useState(false);
  const ownedImageCache = useOwnedImageCache();
  const {
    selectedAdvancedTarget,
    activePreset,
    image,
    transform,
    setTransform,
    exports,
    exportProgress,
    exportFailure,
    isExporting,
    isProcessingImage,
    errorKey,
    error,
    clearExportFailure,
    clearImportError,
    resetFit,
    goToAdvancedCalibration,
  } = useQuickPanelStore(useShallow(quickPanelSelectors.customizeScreen));
  const { importImage: pickImage } = useImageImport((nextImage) => {
    const state = useQuickPanelStore.getState();
    ownedImageCache.track(nextImage);
    state.finishImageProcessing(nextImage);
    ownedImageCache.release(state.image, nextImage);
  });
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
    exportProgress,
    exportFailure,
    isExporting,
    isProcessingImage,
    errorKey,
    error,
    isPreviewAdjusting,
    setIsPreviewAdjusting,
    clearExportFailure,
    dismissImportError: clearImportError,
    pickImage,
    resetFit,
    canReset,
    goToAdvancedCalibration,
  };
}
