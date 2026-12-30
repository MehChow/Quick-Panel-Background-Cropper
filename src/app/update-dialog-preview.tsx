import { PlayUpdatePreviewScreen } from "@/dev/play-update-preview/PlayUpdatePreviewScreen";
import { Redirect } from "expo-router";

export default function UpdateDialogPreviewRoute() {
  return __DEV__ ? <PlayUpdatePreviewScreen /> : <Redirect href="/" />;
}
