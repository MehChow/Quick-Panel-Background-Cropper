import {
  getAdvancedPanelMoveResult,
  getAdvancedPanelResizeResult,
} from "@/features/quick-panel/calibration/advanced/advanced-panel-gesture";
import { gridGapRatio } from "@/features/quick-panel/calibration/advanced/advanced-snap-axis";

const outerRect = { x: 0, y: 0, width: 300, height: 400, radius: 0 };
const startRect = { x: 50, y: 60, width: 80, height: 100, radius: 0 };
const pitchX = outerRect.width / (3 - gridGapRatio);
const gapX = pitchX * gridGapRatio;
const col2Start = pitchX;
const col2End = 2 * pitchX - gapX;
const pitchY = outerRect.height / (4 - gridGapRatio);
const gapY = pitchY * gridGapRatio;
const row2End = 2 * pitchY - gapY;

describe("advanced panel gesture geometry", () => {
  it("converts screen movement to calibration coordinates", () => {
    expect(
      getAdvancedPanelMoveResult({
        dx: 20,
        dy: 10,
        grid: { columns: 1, rows: 1 },
        outerRect,
        scale: 0.5,
        snapSensitivity: "balanced",
        startRect,
      }).rect,
    ).toMatchObject({ x: 90, y: 80 });
  });

  it("resizes from the committed start rectangle", () => {
    expect(
      getAdvancedPanelResizeResult({
        dx: 15,
        dy: 20,
        grid: { columns: 1, rows: 1 },
        outerRect,
        position: "bottomRight",
        scale: 1,
        snapSensitivity: "balanced",
        startRect,
      }).rect,
    ).toMatchObject({ width: 95, height: 120 });
  });

  it("applies resize scale before constraining the rectangle", () => {
    expect(
      getAdvancedPanelResizeResult({
        dx: -20,
        dy: -10,
        grid: { columns: 1, rows: 1 },
        outerRect,
        position: "topLeft",
        scale: 0.5,
        snapSensitivity: "balanced",
        startRect,
      }).rect,
    ).toMatchObject({ x: 0, y: 0, width: 130, height: 160 });
  });

  it("snaps movement and keeps the result inside the outer rectangle", () => {
    const snapped = getAdvancedPanelMoveResult({
      dx: 47,
      dy: 0,
      grid: { columns: 3, rows: 4 },
      outerRect,
      scale: 1,
      snapSensitivity: "balanced",
      startRect,
    });
    const clamped = getAdvancedPanelMoveResult({
      dx: 400,
      dy: 500,
      grid: { columns: 1, rows: 1 },
      outerRect,
      scale: 1,
      snapSensitivity: "balanced",
      startRect,
    });

    expect(snapped.rect.x).toBeCloseTo(col2Start, 6);
    expect(snapped.snapKey).toContain(`left:x:${col2Start.toFixed(2)}`);
    expect(clamped.rect).toMatchObject({ x: 220, y: 300 });
  });

  it("always snaps movement to the configured grid", () => {
    const result = getAdvancedPanelMoveResult({
      dx: 47,
      dy: 0,
      grid: { columns: 3, rows: 4 },
      outerRect,
      scale: 1,
      snapSensitivity: "balanced",
      startRect,
    });

    expect(result.rect.x).toBeCloseTo(col2Start, 6);
    expect(result.snapKey).toContain(`left:x:${col2Start.toFixed(2)}`);
  });

  it("changes movement capture distance without changing the target", () => {
    const input = {
      dx: 40,
      dy: 0,
      grid: { columns: 3, rows: 4 },
      outerRect,
      scale: 1,
      startRect,
    } as const;
    const low = getAdvancedPanelMoveResult({
      ...input,
      snapSensitivity: "low",
    });
    const balanced = getAdvancedPanelMoveResult({
      ...input,
      snapSensitivity: "balanced",
    });

    expect(low.rect.x).not.toBe(balanced.rect.x);
    expect(low.snapKey).toBeNull();
    expect(balanced.snapKey).toContain(`left:x:${col2Start.toFixed(2)}`);
  });

  it("uses the same sensitivity for resizing", () => {
    const input = {
      dx: 49,
      dy: 0,
      grid: { columns: 3, rows: 4 },
      outerRect,
      position: "right" as const,
      scale: 1,
      startRect,
    };
    const low = getAdvancedPanelResizeResult({
      ...input,
      snapSensitivity: "low",
    });
    const balanced = getAdvancedPanelResizeResult({
      ...input,
      snapSensitivity: "balanced",
    });

    expect(low.rect.width).toBe(129);
    expect(low.snapKey).toBeNull();
    expect(balanced.rect.width).toBeCloseTo(col2End - startRect.x, 6);
    expect(balanced.snapKey).toContain(`right:x:${col2End.toFixed(2)}`);
  });

  it.each([39, 41])(
    "keeps the bottom edge above the row when raw bottom crosses it with dy %i",
    (dy) => {
      const result = getAdvancedPanelResizeResult({
        dx: 0,
        dy,
        grid: { columns: 3, rows: 4 },
        outerRect,
        position: "bottom",
        scale: 1,
        snapSensitivity: "balanced",
        startRect,
      });

      expect(result.rect.y + result.rect.height).toBeCloseTo(row2End, 6);
      expect(result.rect.height).toBeCloseTo(row2End - startRect.y, 6);
      expect(result.snapKey).toContain(`bottom:y:${row2End.toFixed(2)}`);
    },
  );

  it.each([71, 73])(
    "keeps the right edge left of the column when raw right crosses it with dx %i",
    (dx) => {
      const result = getAdvancedPanelResizeResult({
        dx,
        dy: 0,
        grid: { columns: 3, rows: 4 },
        outerRect,
        position: "right",
        scale: 1,
        snapSensitivity: "balanced",
        startRect,
      });

      expect(result.rect.x + result.rect.width).toBeCloseTo(col2End, 6);
      expect(result.rect.width).toBeCloseTo(col2End - startRect.x, 6);
      expect(result.snapKey).toContain(`right:x:${col2End.toFixed(2)}`);
    },
  );
});
