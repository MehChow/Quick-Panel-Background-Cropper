import type { ViewInstance } from "react-native";
import { captureRef, releaseCapture } from "react-native-view-shot";
import type { GeneratedExport, PanelDefinition } from "@/features/quick-panel/model/types";
import { exportSidePixels } from "@/features/quick-panel/model/panel-geometry";

// The real sequential renderer still produces each panel. Never save to MediaStore.
const owned = new Set<string>();
export async function capturePanelExport(ref: ViewInstance, panel: PanelDefinition): Promise<GeneratedExport> {
  const uri = await captureRef(ref, {
    format: "png", height: exportSidePixels, width: exportSidePixels, result: "tmpfile",
  });
  owned.add(uri);
  return { id: panel.id, label: panel.label, fileName: panel.fileName, previewUri: uri, uri };
}
export async function saveCapturedExports(files: GeneratedExport[]) {
  if (!files.length || files.some(file => !owned.has(file.uri))) throw new Error("Missing capture");
}
export async function cleanupCapturedExports(files: GeneratedExport[]) {
  for (const {uri} of files) if (owned.delete(uri)) releaseCapture(uri);
}
