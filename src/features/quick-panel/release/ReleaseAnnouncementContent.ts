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

export interface ReleaseAnnouncementSection {
  heading?: string;
  items: string[];
}

export const activeReleaseAnnouncement: ReleaseAnnouncementDescriptor = {
  actionKey: "releaseAnnouncement.v2_0.gotIt",
  bodyKey: "releaseAnnouncement.v2_0.body",
  id: activeReleaseAnnouncementId,
  titleKey: "releaseAnnouncement.v2_0.title",
};

const BULLET_LINE_PATTERN = /^\s*[•\-*]\s*/;

export function parseReleaseAnnouncementItems(body: string): string[] {
  return body
    .split("\n")
    .map((line) => line.trim().replace(BULLET_LINE_PATTERN, ""))
    .filter((line) => line.length > 0);
}

export function parseReleaseAnnouncementSections(
  body: string,
): ReleaseAnnouncementSection[] {
  const lines = body.split("\n").map((line) => line.trim());
  const sections: ReleaseAnnouncementSection[] = [];
  let current: ReleaseAnnouncementSection | null = null;

  for (const line of lines) {
    if (!line) {
      if (current && (current.heading || current.items.length > 0)) {
        sections.push(current);
        current = null;
      }
      continue;
    }

    if (BULLET_LINE_PATTERN.test(line)) {
      const item = line.replace(BULLET_LINE_PATTERN, "").trim();
      if (!item) {
        continue;
      }
      if (!current) {
        current = { items: [] };
      }
      current.items.push(item);
      continue;
    }

    if (current && (current.heading || current.items.length > 0)) {
      sections.push(current);
    }
    current = { heading: line, items: [] };
  }

  if (current && (current.heading || current.items.length > 0)) {
    sections.push(current);
  }

  return sections;
}
