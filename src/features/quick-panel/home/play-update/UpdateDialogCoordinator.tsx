import { activeReleaseAnnouncement } from "@/features/quick-panel/release/ReleaseAnnouncementContent";
import { ReleaseAnnouncementHost } from "@/features/quick-panel/release/ReleaseAnnouncementHost";
import {
  clearPendingPlayUpdate,
  hasCompletedPlayUpdate,
  loadAcknowledgedReleaseAnnouncement,
} from "@/features/quick-panel/store/launch-storage";
import * as Application from "expo-application";
import { useEffect, useState } from "react";
import { PlayUpdateHost } from "./PlayUpdateHost";
import { PlayUpdateSuccessDialog } from "./PlayUpdateSuccessDialog";

interface LaunchCoordinatorState {
  announcementOpen: boolean;
  shouldConsumeSuppressedUpdate: boolean;
  successOpen: boolean;
}

export function UpdateDialogCoordinator() {
  const [launchState, setLaunchState] = useState<LaunchCoordinatorState>(() => {
    const announcementQueued =
      loadAcknowledgedReleaseAnnouncement() !== activeReleaseAnnouncement.id;
    const updateCompleted = hasCompletedPlayUpdate(Application.nativeBuildVersion);

    return {
      announcementOpen: announcementQueued,
      shouldConsumeSuppressedUpdate: announcementQueued && updateCompleted,
      successOpen: !announcementQueued && updateCompleted,
    };
  });

  useEffect(() => {
    if (launchState.shouldConsumeSuppressedUpdate) {
      clearPendingPlayUpdate();
    }
  }, [launchState.shouldConsumeSuppressedUpdate]);

  const acknowledgeSuccess = () => {
    clearPendingPlayUpdate();
    setLaunchState((prev) => ({ ...prev, successOpen: false }));
  };

  const acknowledgeAnnouncement = () => {
    setLaunchState((prev) => ({ ...prev, announcementOpen: false }));
  };

  const playUpdateBlocked = launchState.successOpen || launchState.announcementOpen;

  return (
    <>
      <PlayUpdateSuccessDialog
        onAcknowledge={acknowledgeSuccess}
        open={launchState.successOpen}
      />
      <ReleaseAnnouncementHost
        blocked={launchState.successOpen}
        onAcknowledge={acknowledgeAnnouncement}
      />
      <PlayUpdateHost blocked={playUpdateBlocked} />
    </>
  );
}
