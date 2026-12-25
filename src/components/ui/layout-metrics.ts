import type { QpbcTheme } from "@/theme";

export const DIALOG_MAX_WIDTH = 342;
export const COMPACT_ACTION_VIEWPORT_BREAKPOINT = 340;

export function resolveMaxContentWidth(
  viewportWidth: number,
  theme: QpbcTheme,
): number {
  if (viewportWidth >= 600) {
    return theme.touch.maxContentWidth.wide;
  }

  if (viewportWidth >= 480) {
    return theme.touch.maxContentWidth.medium;
  }

  return theme.touch.maxContentWidth.normal;
}

export function resolveContentWidth(
  viewportWidth: number,
  theme: QpbcTheme,
  horizontalInset: number = theme.spacing.page,
): number {
  const available = Math.max(0, viewportWidth - horizontalInset * 2);
  return Math.min(available, resolveMaxContentWidth(viewportWidth, theme));
}

export function resolveDialogWidth(
  viewportWidth: number,
  theme: QpbcTheme,
): number {
  const available = Math.max(0, viewportWidth - theme.spacing.page * 2);
  return Math.min(available, DIALOG_MAX_WIDTH);
}

export function resolveSheetBottomPadding(
  bottomInset: number,
  theme: QpbcTheme,
): number {
  return Math.max(theme.touch.controlHeight, bottomInset + theme.spacing.page);
}

export function shouldCompactActionPadding(viewportWidth: number): boolean {
  return viewportWidth <= COMPACT_ACTION_VIEWPORT_BREAKPOINT;
}
