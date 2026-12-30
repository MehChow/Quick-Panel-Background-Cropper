import { isRectInside, rectanglesOverlap } from "../../model/calibration-geometry";
import type { EditablePanelItem, PanelId, PanelRect, PanelRects } from "../../model/types";

export { isRectInside, rectanglesOverlap };

export type AlignmentPanelIssue =
  | {
      kind: "outOfBounds";
      panelId: PanelId;
      panelLabel: string;
    }
  | {
      kind: "overlap";
      panelId: PanelId;
      panelLabel: string;
      conflictPanelId: PanelId;
      conflictPanelLabel: string;
    };

export function getActivePanelIssue(
  activeId: PanelId,
  visiblePanelIds: PanelId[],
  panels: PanelRects,
  outerRect: PanelRect,
  panelItems: EditablePanelItem[],
): AlignmentPanelIssue | null {
  const labels = new Map(panelItems.map((item) => [item.id, item.label]));
  const activeRect = panels[activeId];
  const panelLabel = labels.get(activeId) ?? activeId;
  if (!activeRect || !isRectInside(activeRect, outerRect)) {
    return { kind: "outOfBounds", panelId: activeId, panelLabel };
  }

  for (const completedId of visiblePanelIds) {
    if (completedId === activeId) continue;
    const completedRect = panels[completedId];
    if (completedRect && rectanglesOverlap(activeRect, completedRect)) {
      return {
        kind: "overlap",
        panelId: activeId,
        panelLabel,
        conflictPanelId: completedId,
        conflictPanelLabel: labels.get(completedId) ?? completedId,
      };
    }
  }

  return null;
}

export function getReviewLayoutIssue(
  panelItems: EditablePanelItem[],
  panels: PanelRects,
  outerRect: PanelRect,
): AlignmentPanelIssue | null {
  for (const item of panelItems) {
    const rect = panels[item.id];
    if (!rect || !isRectInside(rect, outerRect)) {
      return { kind: "outOfBounds", panelId: item.id, panelLabel: item.label };
    }
  }

  for (let i = 0; i < panelItems.length; i += 1) {
    const first = panelItems[i];
    const firstRect = panels[first.id];
    if (!firstRect) continue;
    for (let j = i + 1; j < panelItems.length; j += 1) {
      const second = panelItems[j];
      const secondRect = panels[second.id];
      if (secondRect && rectanglesOverlap(firstRect, secondRect)) {
        return {
          kind: "overlap",
          panelId: second.id,
          panelLabel: second.label,
          conflictPanelId: first.id,
          conflictPanelLabel: first.label,
        };
      }
    }
  }

  return null;
}

export function formatAlignmentIssue(
  issue: AlignmentPanelIssue | null,
  isReview: boolean,
  t: (key: string, options?: Record<string, string>) => string,
): string | null {
  if (!issue) return null;
  if (issue.kind === "overlap") {
    return t(
      isReview ? "advancedCalibration.reviewOverlapNotice" : "advancedCalibration.panelOverlapNotice",
      { panel: issue.panelLabel, other: issue.conflictPanelLabel },
    );
  }
  return t(
    isReview ? "advancedCalibration.reviewOutOfBoundsNotice" : "advancedCalibration.panelOutOfBoundsNotice",
    { panel: issue.panelLabel },
  );
}
