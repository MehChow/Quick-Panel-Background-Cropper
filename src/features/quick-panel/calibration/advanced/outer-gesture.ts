import type { PanelRect, PickedImage } from "../../model/types";
import { clampRect, clampResizedRect, resizeRect, type HandlePosition } from "../shared/calibration-rect";

export function cropHandle(rect: PanelRect, scale: number, x: number, y: number): HandlePosition | null {
  "worklet";
  const left = Math.abs(x - rect.x * scale);
  const right = Math.abs(x - (rect.x + rect.width) * scale);
  const top = Math.abs(y - rect.y * scale);
  const bottom = Math.abs(y - (rect.y + rect.height) * scale);
  const nearX = Math.min(left, right) <= Math.min(22, rect.width * scale / 3);
  const nearY = Math.min(top, bottom) <= Math.min(22, rect.height * scale / 3);
  if (nearX && nearY) {
    if (top < bottom) return left < right ? "topLeft" : "topRight";
    return left < right ? "bottomLeft" : "bottomRight";
  }
  if (nearX) return left < right ? "left" : "right";
  if (nearY) return top < bottom ? "top" : "bottom";
  return null;
}

export function dragCrop(
  rect: PanelRect, image: PickedImage, handle: HandlePosition | null,
  scale: number, translationX: number, translationY: number,
) {
  "worklet";
  const dx = translationX / scale;
  const dy = translationY / scale;
  return handle
    ? clampResizedRect(resizeRect(rect, handle, dx, dy), image, handle)
    : clampRect({ ...rect, x: rect.x + dx, y: rect.y + dy }, image);
}
