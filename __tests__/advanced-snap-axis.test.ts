import {
  createSnapAxis,
  gridGapRatio,
  maybeSnap,
} from "@/features/quick-panel/calibration/advanced/advanced-snap-axis";

const pitchFor400 = 400 / (4 - gridGapRatio);
const gapFor400 = pitchFor400 * gridGapRatio;
const firstCellEnd = pitchFor400 - gapFor400;
const secondCellStart = pitchFor400;
const firstGapCenter = pitchFor400 - gapFor400 / 2;

describe("advanced snap axis sensitivity", () => {
  it("increases capture and release thresholds from Low to Strong", () => {
    const low = createSnapAxis(0, 400, 4, {
      scale: 1,
      sensitivity: "low",
    });
    const balanced = createSnapAxis(0, 400, 4, {
      scale: 1,
      sensitivity: "balanced",
    });
    const strong = createSnapAxis(0, 400, 4, {
      scale: 1,
      sensitivity: "strong",
    });

    expect(low.captureThreshold).toBe(10);
    expect(balanced.captureThreshold).toBe(20);
    expect(strong.captureThreshold).toBe(30);
    expect(low.releaseThreshold).toBe(3.5);
    expect(balanced.releaseThreshold).toBe(7);
    expect(strong.releaseThreshold).toBe(10.5);
  });

  it("keeps the same perceived threshold across canvas scales", () => {
    const scaleOne = createSnapAxis(0, 200, 4, {
      scale: 1,
      sensitivity: "balanced",
    });
    const scaleTwo = createSnapAxis(0, 100, 4, {
      scale: 2,
      sensitivity: "balanced",
    });

    expect(scaleOne.captureThreshold * 1).toBe(12);
    expect(scaleTwo.captureThreshold * 2).toBe(12);
    expect(scaleOne.releaseThreshold * 1).toBe(4);
    expect(scaleTwo.releaseThreshold * 2).toBe(4);
  });

  it("does not change lines or snap candidates between strengths", () => {
    const low = createSnapAxis(0, 400, 4, {
      scale: 1,
      sensitivity: "low",
    });
    const strong = createSnapAxis(0, 400, 4, {
      scale: 1,
      sensitivity: "strong",
    });

    expect(low.lines).toEqual(strong.lines);
    expect(low.candidates).toEqual(strong.candidates);
  });

  it("produces equal cells and equal interior gaps with no outer gutters at any resolution", () => {
    expect(gridGapRatio).toBe(0.095);
    const axis = createSnapAxis(342, 1828, 8, {
      scale: 0.35,
      sensitivity: "balanced",
    });

    expect(axis.lines[0]).toBe(342);
    expect(axis.lines[8]).toBe(342 + 1828);
    expect(axis.lines[4]).toBeCloseTo(342 + 1828 / 2, 6);

    const cellSizes = Array.from(
      { length: 8 },
      (_, index) => axis.beforeCandidates[index + 1] - axis.afterCandidates[index],
    );
    const gapSizes = Array.from(
      { length: 7 },
      (_, index) => axis.afterCandidates[index + 1] - axis.beforeCandidates[index + 1],
    );

    for (const size of cellSizes) {
      expect(size).toBeCloseTo(cellSizes[0], 6);
    }
    for (const gap of gapSizes) {
      expect(gap).toBeCloseTo(gapSizes[0], 6);
    }
    // Every interior dot sits dead-center in its gutter, closer to outer edges than naive L*k/N
    expect(axis.lines[1]).toBeCloseTo(
      (axis.beforeCandidates[1] + axis.afterCandidates[1]) / 2,
      6,
    );
    expect(axis.lines[1]).toBeLessThan(342 + 1828 / 8);
    expect(axis.lines[7]).toBeGreaterThan(342 + (1828 * 7) / 8);
  });

  it.each([
    ["bottom", firstGapCenter - 1, firstCellEnd],
    ["bottom", firstGapCenter + 1, firstCellEnd],
    ["top", firstGapCenter - 1, secondCellStart],
    ["top", firstGapCenter + 1, secondCellStart],
    ["right", firstGapCenter - 1, firstCellEnd],
    ["right", firstGapCenter + 1, firstCellEnd],
    ["left", firstGapCenter - 1, secondCellStart],
    ["left", firstGapCenter + 1, secondCellStart],
  ] as const)(
    "keeps the %s edge on its owned side when dragged to %d",
    (edge, value, expected) => {
      const axis = createSnapAxis(0, 400, 4, {
        scale: 1,
        sensitivity: "balanced",
      });

      expect(maybeSnap(value, 50, axis, edge).value).toBeCloseTo(expected, 6);
    },
  );

  it.each(["low", "balanced", "strong"] as const)(
    "keeps directional destinations unchanged at %s sensitivity",
    (sensitivity) => {
      const axis = createSnapAxis(0, 400, 4, { scale: 1, sensitivity });

      expect(maybeSnap(firstGapCenter, 50, axis, "bottom").value).toBeCloseTo(firstCellEnd, 6);
      expect(maybeSnap(firstGapCenter, 50, axis, "top").value).toBeCloseTo(secondCellStart, 6);
      expect(maybeSnap(firstGapCenter, 50, axis, "right").value).toBeCloseTo(firstCellEnd, 6);
      expect(maybeSnap(firstGapCenter, 50, axis, "left").value).toBeCloseTo(secondCellStart, 6);
    },
  );

  it("keeps exact outer boundaries available to both directions", () => {
    const axis = createSnapAxis(0, 400, 4, {
      scale: 1,
      sensitivity: "balanced",
    });

    expect(maybeSnap(3, 50, axis, "left").value).toBe(0);
    expect(maybeSnap(3, 50, axis, "right").value).toBe(0);
    expect(maybeSnap(397, 350, axis, "left").value).toBe(400);
    expect(maybeSnap(397, 350, axis, "right").value).toBe(400);
  });
});
