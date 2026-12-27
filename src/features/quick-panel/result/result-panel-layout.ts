export interface ResultPanelLayoutInput {
  availableHeight: number;
  availableWidth: number;
  itemCount: number;
}

export interface ResultPanelLayout {
  columnGap: number;
  columns: 1 | 2;
  gridWidth: number;
  rowGap: number;
  tileSize: number;
}

export const RESULT_GRID_GAP = 16;
export const RESULT_SHADOW_GUTTER = 12;

const defaultGridWidth = 342;
const minTwoColumnTileSize = 112;
const minSingleTileSize = 128;
const maxSingleTileSize = 216;
const singleTileLabelAllowance = 48;

export function formatExportOrder(index: number): string {
  return String(index + 1).padStart(2, "0");
}

export function getResultPanelLayout({
  availableHeight,
  availableWidth,
  itemCount,
}: ResultPanelLayoutInput): ResultPanelLayout {
  const gridWidth = availableWidth > 0 ? Math.floor(availableWidth) : defaultGridWidth;
  const columns: 1 | 2 = itemCount === 1 ? 1 : 2;

  if (columns === 1) {
    const widthLimited = Math.floor(gridWidth * 0.62);
    const heightLimited =
      availableHeight > 0
        ? Math.floor(availableHeight - singleTileLabelAllowance)
        : maxSingleTileSize;
    const tileSize = Math.min(
      maxSingleTileSize,
      gridWidth,
      Math.max(minSingleTileSize, Math.min(widthLimited, heightLimited)),
    );

    return {
      columnGap: RESULT_GRID_GAP,
      columns,
      gridWidth,
      rowGap: RESULT_GRID_GAP,
      tileSize,
    };
  }

  const tileSize = Math.max(
    minTwoColumnTileSize,
    Math.floor((gridWidth - RESULT_GRID_GAP) / 2),
  );

  return {
    columnGap: RESULT_GRID_GAP,
    columns,
    gridWidth,
    rowGap: RESULT_GRID_GAP,
    tileSize,
  };
}
