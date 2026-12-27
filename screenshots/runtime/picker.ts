import { Asset } from "expo-asset";
import { preparePickedImage } from "@/features/quick-panel/image-import/prepare-picked-image";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";

async function prepare(moduleId: number) {
  const asset = await Asset.fromModule(moduleId).downloadAsync();
  if (!asset.localUri || !asset.width || !asset.height) throw new Error("Fixture unavailable");
  const {uri, width, height} = await preparePickedImage({
    uri: asset.localUri, width: asset.width, height: asset.height, fileName: asset.name + "." + asset.type,
  });
  // Prepared files are shared for the lifetime of this capture client.
  return {uri, width, height};
}
let pending: ReturnType<typeof load> | undefined;
async function load() {
  const screenshot = await prepare(require("../fixtures/quick-panel.jpeg"));
  const image = await prepare(require("../fixtures/background.png"));
  const contrast = await prepare(require("./contrast.png"));
  return {screenshot, image, contrast};
}
export function fixtures() { return pending ??= load(); }
let photos = 0;
export function photoAttempts() { return photos; }
let attempt = 0;
let testRecalibration = false;
export function resetSetupPicker(saved: boolean) { photos = 0; attempt = 0; testRecalibration = saved; }
export function setupAttempts() { return attempt; }

export async function pickImageFromLibrary() {
  const {step} = useQuickPanelStore.getState();
  const {screenshot, image} = await fixtures();
  if (step !== "advancedCalibration" && step !== "calibration") {
    photos++;
    if (photos === 2) return null;
    if (photos === 3 || photos === 4) throw new Error("errors.unableToProcessImage");
    if (photos === 5) return (await fixtures()).contrast;
    return image;
  }
  attempt++;
  // Saved journeys exercise initial retry, cancellation, failure and replacement.
  if (testRecalibration) {
    if (attempt === 1 || attempt === 4) throw new Error("errors.unableToProcessImage");
    if (attempt === 3) return null;
  }
  return screenshot;
}
