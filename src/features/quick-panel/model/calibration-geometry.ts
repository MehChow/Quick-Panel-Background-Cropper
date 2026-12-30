import type {
  ButtonCalibrationItem,
  ControlPanelId,
  ControlPanelRects,
  PanelRect,
  PanelRects,
  PickedImage,
} from "./types";

const BOUNDS_EPSILON = 0.75;

export function validOuterRect(
  rect: PanelRect | null | undefined,
  image: PickedImage | null | undefined,
): rect is PanelRect {
  if (!image || !rect) return false;
  const { x, y, width, height } = rect;
  return (
    [image.width, image.height, x, y, width, height].every(Number.isFinite) &&
    x >= 0 &&
    y >= 0 &&
    width > 0 &&
    height > 0 &&
    x + width <= image.width + 1e-6 &&
    y + height <= image.height + 1e-6
  );
}

export function rectanglesOverlap(a: PanelRect, b: PanelRect): boolean {
  return (
    a.x < b.x + b.width - BOUNDS_EPSILON &&
    a.x + a.width > b.x + BOUNDS_EPSILON &&
    a.y < b.y + b.height - BOUNDS_EPSILON &&
    a.y + a.height > b.y + BOUNDS_EPSILON
  );
}

export function isRectInside(rect: PanelRect, outer: PanelRect): boolean {
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.x >= outer.x - BOUNDS_EPSILON &&
    rect.y >= outer.y - BOUNDS_EPSILON &&
    rect.x + rect.width <= outer.x + outer.width + BOUNDS_EPSILON &&
    rect.y + rect.height <= outer.y + outer.height + BOUNDS_EPSILON
  );
}

export function hasOverlappingPanels(
  panels: Record<string, PanelRect>,
  enabledPanels: string[],
): boolean {
  return enabledPanels.some((id, index) =>
    enabledPanels
      .slice(index + 1)
      .some((otherId) => rectanglesOverlap(panels[id], panels[otherId])),
  );
}

export function arePanelsValid(
  panels: Record<string, PanelRect>,
  outerRect: PanelRect,
  enabledPanels: string[],
): boolean {
  return (
    enabledPanels.length > 0 &&
    enabledPanels.every((id) => isRectInside(panels[id], outerRect)) &&
    !hasOverlappingPanels(panels, enabledPanels)
  );
}

export function areButtonsValid(
  buttons: ButtonCalibrationItem[],
  outerRect: PanelRect,
): boolean {
  return (
    buttons.length > 0 &&
    arePanelsValid(
      getButtonPanelRects(buttons),
      outerRect,
      buttons.map((button) => button.id),
    )
  );
}

export function scaleRect(
  rect: PanelRect,
  scaleX: number,
  scaleY: number,
): PanelRect {
  return {
    x: rect.x * scaleX,
    y: rect.y * scaleY,
    width: rect.width * scaleX,
    height: rect.height * scaleY,
    radius: rect.radius * Math.min(scaleX, scaleY),
  };
}

export function scalePanelsToOuter(
  panels: Record<string, PanelRect>,
  sourceOuter: PanelRect,
  targetOuter: PanelRect,
): PanelRects {
  const scaleX = targetOuter.width / sourceOuter.width;
  const scaleY = targetOuter.height / sourceOuter.height;

  return Object.fromEntries(
    Object.entries(panels).map(([id, rect]) => [
      id,
      {
        x: targetOuter.x + (rect.x - sourceOuter.x) * scaleX,
        y: targetOuter.y + (rect.y - sourceOuter.y) * scaleY,
        width: rect.width * scaleX,
        height: rect.height * scaleY,
        radius: 0,
      },
    ]),
  );
}

export function scaleControlPanelsToOuter(
  panels: ControlPanelRects,
  sourceOuter: PanelRect,
  targetOuter: PanelRect,
): ControlPanelRects {
  const scaled = scalePanelsToOuter(panels, sourceOuter, targetOuter);
  return mapControlPanels((id) => ({
    ...scaled[id],
    radius: panels[id].radius,
  }));
}

export function scaleButtonsToOuter(
  buttons: ButtonCalibrationItem[],
  sourceOuter: PanelRect,
  targetOuter: PanelRect,
): ButtonCalibrationItem[] {
  const scaled = scalePanelsToOuter(
    getButtonPanelRects(buttons),
    sourceOuter,
    targetOuter,
  );
  return buttons.map((button) => ({
    ...button,
    rect: { ...(scaled[button.id] ?? button.rect), radius: 0 },
  }));
}

export function getButtonPanelRects(
  buttons: ButtonCalibrationItem[],
): PanelRects {
  return Object.fromEntries(buttons.map((button) => [button.id, button.rect]));
}

export function mapControlPanels<T>(
  create: (id: ControlPanelId) => T,
): Record<ControlPanelId, T> {
  return {
    buttonBox: create("buttonBox"),
    brightness: create("brightness"),
    volume: create("volume"),
    mediaPlayer: create("mediaPlayer"),
  };
}
