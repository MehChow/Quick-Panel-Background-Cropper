import { ReleaseAnnouncementHost } from "@/features/quick-panel/release/ReleaseAnnouncementHost";
import { clearPendingPlayUpdate, hasCompletedPlayUpdate } from "@/features/quick-panel/store/storage";
import * as Application from "expo-application";
import { useState } from "react";
import { PlayUpdateHost } from "./PlayUpdateHost";
import { PlayUpdateSuccessDialog } from "./PlayUpdateSuccessDialog";

export function UpdateDialogCoordinator() {
  const [successOpen, setSuccessOpen] = useState(() => hasCompletedPlayUpdate(Application.nativeBuildVersion));
  const acknowledge = () => {
    clearPendingPlayUpdate();
    setSuccessOpen(false);
  };
  return (
    <>
      <PlayUpdateSuccessDialog open={successOpen} onAcknowledge={acknowledge} />
      <ReleaseAnnouncementHost blocked={successOpen} />
      <PlayUpdateHost blocked={successOpen} />
    </>
  );
}
