export type ButtonIdentifierArrangement = "together" | "apart";

export const defaultButtonIdentifierArrangement: ButtonIdentifierArrangement =
  "together";
export const defaultHorizontalIdentifierPosition = 50;
// Validated on Galaxy S25+ across en, zh-TW and es long 2x1 Button labels (Ticket 16).
export const defaultHorizontalIdentifierPadding = 35;
export const defaultVerticalIdentifierPosition = 50;

export function normalizeButtonIdentifierArrangement(
  value: unknown,
): ButtonIdentifierArrangement | null {
  return value === "together" || value === "apart" ? value : null;
}
