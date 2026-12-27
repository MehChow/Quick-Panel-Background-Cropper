import { recordCrashlyticsError } from "@/lib/crashlytics";
import { File } from "expo-file-system";
import { Album, Asset, requestPermissionsAsync } from "expo-media-library";
import { Platform, type ViewInstance } from "react-native";
import { captureRef, releaseCapture } from "react-native-view-shot";
import {
  ExportStageError,
  isExportStageError,
} from "../../model/export-status";
import { translate } from "../../model/i18n";
import { exportSidePixels } from "../../model/panel-geometry";
import type { GeneratedExport, PanelDefinition } from "../../model/types";
import { deleteOwnedCacheUris, getExportCacheFile } from "../../cache/cache-files";

export interface SaveCapturedExportsOptions {
  onSaved?: (savedCount: number) => void;
}

export async function capturePanelExport(
  ref: ViewInstance,
  panel: PanelDefinition,
): Promise<GeneratedExport> {
  let tmpUri: string;

  try {
    tmpUri = await captureRef(ref, {
      fileName: panel.fileName.replace(".png", ""),
      format: "png",
      height: exportSidePixels,
      quality: 1,
      result: "tmpfile",
      width: exportSidePixels,
    });
  } catch (error) {
    void recordCrashlyticsError(error, {
      action: "capture_export_panel",
      panelId: panel.id,
    });
    throw error;
  }

  try {
    const source = new File(tmpUri);
    const target = getExportCacheFile(panel.fileName);
    await source.copy(target, { overwrite: true });
    return {
      fileName: panel.fileName,
      id: panel.id,
      label: panel.label,
      previewUri: target.uri,
      uri: target.uri,
    };
  } finally {
    releaseCapture(tmpUri);
  }
}

export async function saveCapturedExports(
  files: GeneratedExport[],
  options?: SaveCapturedExportsOptions,
): Promise<void> {
  const totalCount = files.length;
  let permission: Awaited<ReturnType<typeof requestPermissionsAsync>>;

  try {
    permission = await requestPermissionsAsync(true);
  } catch (error) {
    throw new ExportStageError(
      "galleryWrite",
      error instanceof Error ? error.message : translate("errors.unableToExport"),
      { savedCount: 0, totalCount },
      error,
    );
  }

  if (permission.status !== "granted") {
    throw new ExportStageError(
      "permissionDenied",
      translate("errors.mediaLibraryPermission"),
      { savedCount: 0, totalCount },
    );
  }

  let savedCount = 0;
  const recordSaved = () => {
    savedCount += 1;
    options?.onSaved?.(savedCount);
  };

  try {
    if (Platform.OS !== "android") {
      for (const file of files) {
        await Asset.create(file.uri);
        recordSaved();
      }
      return;
    }

    const albumName = translate("export.albumName");
    const existingAlbum = await Album.get(albumName);

    if (existingAlbum) {
      for (const file of files) {
        await Asset.create(file.uri, existingAlbum);
        recordSaved();
      }
      return;
    }

    const [firstFile, ...remainingFiles] = files;
    if (!firstFile) {
      return;
    }

    const album = await Album.create(albumName, [firstFile.uri]);
    recordSaved();
    for (const file of remainingFiles) {
      await Asset.create(file.uri, album);
      recordSaved();
    }
  } catch (error) {
    if (isExportStageError(error)) {
      throw error;
    }
    throw new ExportStageError(
      savedCount > 0 ? "galleryPartialWrite" : "galleryWrite",
      error instanceof Error ? error.message : translate("errors.unableToExport"),
      { savedCount, totalCount },
      error,
    );
  }
}

export async function cleanupCapturedExports(
  files: GeneratedExport[],
): Promise<void> {
  for (const file of files) {
    deleteOwnedCacheUris([file.uri], {
      action: "cleanup_export_file",
      panelId: file.id,
    });
  }
}
