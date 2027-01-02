export const SHEET_DISMISS_HEIGHT_RATIO = 0.35;
export const SHEET_DISMISS_MIN_DISTANCE = 120;
export const SHEET_DISMISS_FLICK_VELOCITY = 1000;
export const SHEET_DISMISS_FLICK_MIN_DISTANCE = 40;
export const SHEET_OPEN_DURATION_MS = 240;
export const SHEET_CLOSE_DURATION_MS = 220;
export const SHEET_CLOSE_MIN_DURATION_MS = 90;

export function clampSheetDragOffset(translationY: number): number {
  "worklet";
  return translationY > 0 ? translationY : 0;
}

export function resolveSheetDismissDistance(sheetHeight: number): number {
  "worklet";
  if (sheetHeight <= 0) {
    return SHEET_DISMISS_MIN_DISTANCE;
  }
  if (sheetHeight < SHEET_DISMISS_MIN_DISTANCE) {
    return sheetHeight * 0.5;
  }
  return Math.max(
    SHEET_DISMISS_MIN_DISTANCE,
    sheetHeight * SHEET_DISMISS_HEIGHT_RATIO,
  );
}

export function shouldDismissSheetDrag(
  translationY: number,
  velocityY: number,
  sheetHeight: number,
): boolean {
  "worklet";
  const drag = clampSheetDragOffset(translationY);
  if (drag >= resolveSheetDismissDistance(sheetHeight)) {
    return true;
  }
  return (
    velocityY > SHEET_DISMISS_FLICK_VELOCITY &&
    drag >= SHEET_DISMISS_FLICK_MIN_DISTANCE
  );
}

export function computeSheetScrimOpacity(
  translationY: number,
  sheetHeight: number,
): number {
  "worklet";
  const drag = clampSheetDragOffset(translationY);
  const safeHeight = Math.max(1, sheetHeight);
  return Math.max(0, Math.min(1, 1 - drag / safeHeight));
}

export function computeSheetCloseDuration(
  currentOffset: number,
  targetOffset: number,
): number {
  "worklet";
  const safeTarget = Math.max(1, targetOffset);
  const remaining = Math.max(0, safeTarget - Math.max(0, currentOffset));
  const ratio = Math.min(1, remaining / safeTarget);
  return Math.max(
    SHEET_CLOSE_MIN_DURATION_MS,
    Math.round(SHEET_CLOSE_DURATION_MS * ratio),
  );
}
