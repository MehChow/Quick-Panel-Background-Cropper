import type { AdvancedTarget } from "../model/types";

// The gallery starts on the middle dot, with Buttons to the left.
export const pages: AdvancedTarget[] = ["buttons", "controls", "combined"];
export const helpOrder: AdvancedTarget[] = ["controls", "buttons", "combined"];

export function adjacentTarget(target: AdvancedTarget, direction: number) {
  return pages[(pages.indexOf(target) + direction + pages.length) % pages.length];
}
