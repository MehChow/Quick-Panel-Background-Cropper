import type { ButtonIdentifierContentMode } from "./button-identifier-content";
import {
  defaultButtonIdentifierArrangement,
  defaultHorizontalIdentifierPadding,
  defaultHorizontalIdentifierPosition,
  defaultVerticalIdentifierPosition,
  normalizeButtonIdentifierArrangement,
  type ButtonIdentifierArrangement,
} from "./button-identifier-placement";
import { getExportSquareRect } from "./panel-geometry";
import type {
  AdvancedSnapGrid,
  ButtonIdentifierDefinition,
  PanelDefinition,
  PanelRect,
} from "./types";

export {
  defaultButtonIdentifierArrangement,
  defaultHorizontalIdentifierPadding,
  defaultHorizontalIdentifierPosition,
  defaultVerticalIdentifierPosition,
  normalizeButtonIdentifierArrangement,
  type ButtonIdentifierArrangement,
};

export interface ButtonIdentifierBounds {
  height: number;
  width: number;
  x: number;
  y: number;
}

export type ButtonIdentifierLayoutKind =
  | "horizontal"
  | "vertical"
  | "single"
  | "corner";

export interface ButtonIdentifierPositions {
  arrangement?: ButtonIdentifierArrangement;
  horizontal: number;
  horizontalPadding?: number;
  vertical: number;
}

interface ConstrainedAxisOffsetInput {
  axisLength: number;
  contentLength: number;
  inset: number;
  position: number;
}

export interface ApartSidePaddingInput {
  axisLength: number;
  gap: number;
  iconBackgroundSize: number;
  labelWidth: number;
  maxPadding: number;
  minPadding: number;
  paddingFraction: number;
}

export interface ButtonIdentifierLayout {
  apartMaxLabelWidth: number;
  apartMaxPadding: number;
  apartMinPadding: number;
  bounds: ButtonIdentifierBounds;
  cornerLabelInset: number;
  cornerPadding: number;
  fontSize: number;
  gap: number;
  iconBackgroundSize: number;
  iconSize: number;
  inset: number;
  kind: ButtonIdentifierLayoutKind;
  maxLabelWidth: number;
  minimumFontScale: number;
  showLabel: boolean;
}

const identifierRatios = {
  apartMaxPadding: 0.42,
  apartMinPadding: 0.08,
  cornerLabelInset: 0.04,
  cornerPadding: 0.14,
  font: 0.18,
  gap: 0.08,
  icon: 0.34,
  iconBackground: 1.75,
  inset: 0.14,
} as const;

export function getEffectiveButtonIdentifierArrangement(
  kind: ButtonIdentifierLayoutKind,
  contentMode: ButtonIdentifierContentMode,
  arrangement: ButtonIdentifierArrangement = defaultButtonIdentifierArrangement,
): ButtonIdentifierArrangement {
  return kind === "horizontal"
    && contentMode === "both"
    && arrangement === "apart"
    ? "apart"
    : "together";
}

export function getButtonGridSpan(
  rect: PanelRect,
  outerRect: PanelRect,
  grid: AdvancedSnapGrid,
) {
  const columnWidth = outerRect.width / grid.columns;
  const rowHeight = outerRect.height / grid.rows;
  return {
    columnSpan: clamp(Math.round(rect.width / columnWidth), 1, grid.columns),
    rowSpan: clamp(Math.round(rect.height / rowHeight), 1, grid.rows),
  };
}

export function getButtonExportBounds(
  panel: PanelDefinition,
  side: number,
): ButtonIdentifierBounds {
  const square = getExportSquareRect(panel);
  const scale = side / square.width;
  return {
    x: (panel.rect.x - square.x) * scale,
    y: (panel.rect.y - square.y) * scale,
    width: panel.rect.width * scale,
    height: panel.rect.height * scale,
  };
}

export function getButtonIdentifierLayout(
  bounds: ButtonIdentifierBounds,
  identifier: ButtonIdentifierDefinition,
  renderedReferenceCellSize: number,
): ButtonIdentifierLayout {
  const kind = getButtonIdentifierLayoutKind(identifier);
  const iconSize = round(renderedReferenceCellSize * identifierRatios.icon);
  const iconBackgroundSize = round(iconSize * identifierRatios.iconBackground);
  const fontSize = round(renderedReferenceCellSize * identifierRatios.font);
  const gap = round(renderedReferenceCellSize * identifierRatios.gap);
  const inset = round(renderedReferenceCellSize * identifierRatios.inset);
  const apartMinPadding = round(
    renderedReferenceCellSize * identifierRatios.apartMinPadding,
  );
  const apartMaxPadding = round(
    renderedReferenceCellSize * identifierRatios.apartMaxPadding,
  );
  const cornerPadding = round(
    renderedReferenceCellSize * identifierRatios.cornerPadding,
  );
  const cornerLabelInset = round(
    renderedReferenceCellSize * identifierRatios.cornerLabelInset,
  );
  const showLabel = kind === "horizontal" || kind === "corner";
  const maxLabelWidth = kind === "corner"
    ? Math.max(0, bounds.width - cornerPadding * 2 - cornerLabelInset)
    : showLabel
      ? Math.max(0, bounds.width - inset * 2 - iconBackgroundSize - gap)
      : 0;
  const apartMaxLabelWidth = kind === "horizontal"
    ? Math.max(0, bounds.width - apartMinPadding * 2 - iconBackgroundSize - gap)
    : 0;

  return {
    apartMaxLabelWidth,
    apartMaxPadding,
    apartMinPadding,
    bounds,
    cornerLabelInset,
    cornerPadding,
    fontSize,
    gap,
    iconBackgroundSize,
    iconSize,
    inset,
    kind,
    maxLabelWidth,
    minimumFontScale: 0.7,
    showLabel,
  };
}

export function getButtonIdentifierLayoutKind(
  identifier: ButtonIdentifierDefinition,
): ButtonIdentifierLayoutKind {
  const { columnSpan, rowSpan } = identifier;
  if (rowSpan === 1 && columnSpan === 1) return "single";
  if (rowSpan === 1 && columnSpan > 1) return "horizontal";
  if (columnSpan === 1 && rowSpan > 1) return "vertical";
  return "corner";
}

export function getConstrainedAxisOffset({
  axisLength,
  contentLength,
  inset,
  position,
}: ConstrainedAxisOffsetInput): number {
  const safeStart = inset;
  const safeEnd = Math.max(
    safeStart,
    axisLength - inset - contentLength,
  );
  const normalized = clamp(position, 0, 1);
  return safeStart + (safeEnd - safeStart) * normalized;
}

export function getApartSidePadding({
  axisLength,
  gap,
  iconBackgroundSize,
  labelWidth,
  maxPadding,
  minPadding,
  paddingFraction,
}: ApartSidePaddingInput): number {
  const normalized = clamp(paddingFraction, 0, 1);
  const safeMax = Math.max(
    0,
    (axisLength - iconBackgroundSize - gap - labelWidth) / 2,
  );
  const desired = minPadding + (maxPadding - minPadding) * normalized;
  return Math.min(desired, safeMax);
}

function round(value: number) {
  return Math.round(value * 1000) / 1000;
}

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}
