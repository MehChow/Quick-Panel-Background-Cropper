import type { ViewInstance } from "react-native";
import { captureRef, releaseCapture } from "react-native-view-shot";
import { ExportStageError } from "@/features/quick-panel/model/export-status";
import { translate } from "@/features/quick-panel/model/i18n";
import type { GeneratedExport, PanelDefinition } from "@/features/quick-panel/model/types";
import { exportSidePixels } from "@/features/quick-panel/model/panel-geometry";

export interface SaveCapturedExportsOptions {
  onSaved?: (savedCount: number) => void;
}

// The real sequential renderer still produces each panel. Never save to MediaStore.
const owned = new Set<string>();
let testExportRecovery = false;
let captureAttempt = 0;
let saveAttempt = 0;
let galleryWriteCount = 0;

export function resetExportHarness(testRecovery: boolean) {
  for (const uri of owned) releaseCapture(uri);
  owned.clear();
  testExportRecovery = testRecovery;
  captureAttempt = 0;
  saveAttempt = 0;
  galleryWriteCount = 0;
}

export function exportHarnessStats() {
  return {
    captureAttempt,
    galleryWriteCount,
    ownedCount: owned.size,
    saveAttempt,
  };
}

export async function capturePanelExport(ref: ViewInstance, panel: PanelDefinition): Promise<GeneratedExport> {
  captureAttempt += 1;
  // In fresh journeys, fail capture #2 after panel #1 succeeds to verify F6 and zero Gallery writes.
  if (testExportRecovery && captureAttempt === 2) {
    throw new ExportStageError(
      "capture",
      translate("errors.exportSurfaceMissing", { panel: panel.label }),
      { savedCount: 0, totalCount: 0 },
    );
  }
  const uri = await captureRef(ref, {
    format: "png", height: exportSidePixels, width: exportSidePixels, result: "tmpfile",
  });
  owned.add(uri);
  return { id: panel.id, label: panel.label, fileName: panel.fileName, previewUri: uri, uri };
}

export async function saveCapturedExports(
  files: GeneratedExport[],
  options?: SaveCapturedExportsOptions,
) {
  if (!files.length || files.some(file => !owned.has(file.uri))) throw new Error("Missing capture");
  saveAttempt += 1;
  if (testExportRecovery && saveAttempt === 1) {
    throw new ExportStageError(
      "permissionDenied",
      translate("errors.mediaLibraryPermission"),
      { savedCount: 0, totalCount: files.length },
    );
  }
  if (testExportRecovery && saveAttempt === 2) {
    galleryWriteCount += 1;
    options?.onSaved?.(1);
    throw new ExportStageError(
      "galleryPartialWrite",
      translate("errors.unableToExport"),
      { savedCount: 1, totalCount: files.length },
    );
  }
  for (let index = 0; index < files.length; index += 1) {
    galleryWriteCount += 1;
    options?.onSaved?.(index + 1);
  }
}

export async function cleanupCapturedExports(files: GeneratedExport[]) {
  for (const {uri} of files) if (owned.delete(uri)) releaseCapture(uri);
}
