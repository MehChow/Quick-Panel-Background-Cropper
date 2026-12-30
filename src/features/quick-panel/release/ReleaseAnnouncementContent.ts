import type { ImageSource } from "expo-image";

export const guidedRevampAnnouncementId = "v2.0-guided-revamp-announcement";
export const activeReleaseAnnouncementId = guidedRevampAnnouncementId;

export interface ReleaseAnnouncementDescriptor {
  actionKey: string;
  bodyKey: string;
  id: string;
  mediaAccessibilityKey?: string;
  mediaSources?: ImageSource[];
  titleKey: string;
}

export const activeReleaseAnnouncement: ReleaseAnnouncementDescriptor = {
  actionKey: "releaseAnnouncement.v2_0.gotIt",
  bodyKey: "releaseAnnouncement.v2_0.body",
  id: activeReleaseAnnouncementId,
  titleKey: "releaseAnnouncement.v2_0.title",
};

export function parseReleaseAnnouncementItems(body: string): string[] {
  return body
    .split("\n")
    .map((line) => line.trim().replace(/^[•\-*]\s*/, ""))
    .filter((line) => line.length > 0);
}
