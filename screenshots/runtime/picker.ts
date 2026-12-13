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
  return {screenshot, image};
}
export function fixtures() { return pending ??= load(); }
export async function pickImageFromLibrary() {
  const {step} = useQuickPanelStore.getState();
  const {screenshot, image} = await fixtures();
  return step === "calibration" || step === "advancedCalibration" ? screenshot : image;
}
