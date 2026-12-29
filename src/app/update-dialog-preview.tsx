import { PlayUpdatePreviewScreen } from "@/features/quick-panel/home/play-update/PlayUpdatePreviewScreen";
import { Redirect } from "expo-router";

export default function UpdateDialogPreviewRoute() {
  return __DEV__ ? <PlayUpdatePreviewScreen /> : <Redirect href="/" />;
}
