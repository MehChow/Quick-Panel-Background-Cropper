import { recordCrashlyticsError } from "@/lib/crashlytics";
import { useEffect, useRef } from "react";
import { deleteOwnedCacheUris } from "../cache/cache-files";
import type { PickedImage } from "../model/types";
import { useQuickPanelStore } from "../store/quick-panel-store";
import { pickImageFromLibrary } from "./pick-image-from-library";

const importErrorKeys = new Set([
  "errors.unableToProcessImage",
  "errors.unableToOpenImagePicker",
  "errors.imagePickerRestartRequired",
]);

export function isImageImportError(key: string | null) {
  return key !== null && importErrorKeys.has(key);
}

/** The callback installs a prepared image synchronously and takes its ownership. */
export function useImageImport(onSelected: (image: PickedImage) => void) {
  const operation = useRef<object | null>(null);
  const mounted = useRef(true);
  const isImporting = useQuickPanelStore((state) => state.isProcessingImage);
  const cancelImport = () => {
    if (!operation.current) return;
    operation.current = null;
    useQuickPanelStore.setState({ isProcessingImage: false });
  };
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      cancelImport();
    };
  }, []);

  const importImage = async () => {
    const state = useQuickPanelStore.getState();
    if (!mounted.current || operation.current || state.isProcessingImage || state.isExporting) return;
    const token = {};
    operation.current = token;
    state.startImageProcessing();
    // Navigation can reset the processing flag before the old route unmounts.
    // Relinquish this operation immediately so its finally cannot unlock a newer picker.
    const unsubscribe = useQuickPanelStore.subscribe((latest) => {
      if (operation.current === token && (!latest.isProcessingImage ||
          latest.selectedAdvancedTarget !== state.selectedAdvancedTarget || latest.step !== state.step)) {
        operation.current = null;
      }
    });
    try {
      const image = await pickImageFromLibrary();
      if (!image) return;
      if (operation.current !== token || !mounted.current) {
        const retained = useQuickPanelStore.getState().image?.ownedCacheUris;
        const abandoned = (image.ownedCacheUris ?? []).filter((uri) => !retained?.includes(uri));
        if (abandoned.length) deleteOwnedCacheUris(abandoned, { action: "cleanup_abandoned_import" });
        return;
      }
      onSelected(image);
    } catch (error) {
      if (operation.current !== token || !mounted.current) return;
      void recordCrashlyticsError(error instanceof Error ? error.cause ?? error : error, {
        action: "import_image", mode: state.selectedAdvancedTarget, presetId: state.activePreset.id,
      });
      state.failImageProcessing(null,
        error instanceof Error && importErrorKeys.has(error.message)
          ? error.message : "errors.unableToProcessImage");
    } finally {
      unsubscribe();
      if (operation.current === token) {
        operation.current = null;
        useQuickPanelStore.setState({ isProcessingImage: false });
      }
    }
  };

  return { cancelImport, importImage, isImporting };
}
