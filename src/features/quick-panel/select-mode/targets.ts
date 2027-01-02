import type { AdvancedTarget } from "../model/types";

// The gallery starts on the middle dot, with Buttons to the left.
export const pages: AdvancedTarget[] = ["buttons", "controls", "combined"];
export const helpOrder: AdvancedTarget[] = ["controls", "buttons", "combined"];

export function targetAt(index: number) {
  "worklet";
  return pages[((index % pages.length) + pages.length) % pages.length];
}
