import { useState } from "react";
import {
  acknowledgeReleaseAnnouncement,
  hasPendingUpgradeNote,
  loadAcknowledgedReleaseAnnouncement,
} from "../store/launch-storage";
import { activeReleaseAnnouncement } from "./ReleaseAnnouncementContent";
import { ReleaseAnnouncementDialog } from "./ReleaseAnnouncementDialog";

interface ReleaseAnnouncementHostProps {
  blocked?: boolean;
  onAcknowledge?: () => void;
}

export function ReleaseAnnouncementHost({
  blocked = false,
  onAcknowledge,
}: ReleaseAnnouncementHostProps) {
  const [isOpen, setIsOpen] = useState(
    () => loadAcknowledgedReleaseAnnouncement() !== activeReleaseAnnouncement.id,
  );

  const [pendingUpgradeNote] = useState(hasPendingUpgradeNote);

  const acknowledge = () => {
    acknowledgeReleaseAnnouncement(activeReleaseAnnouncement.id);
    setIsOpen(false);
    onAcknowledge?.();
  };

  return (
    <ReleaseAnnouncementDialog
      descriptor={activeReleaseAnnouncement}
      onDismiss={acknowledge}
      open={isOpen && !blocked}
      pendingUpgradeNote={pendingUpgradeNote}
    />
  );
}
