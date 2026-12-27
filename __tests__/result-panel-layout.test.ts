import {
  formatExportOrder,
  getResultPanelLayout,
  RESULT_GRID_GAP,
} from "@/features/quick-panel/result/result-panel-layout";

describe("formatExportOrder", () => {
  it("formats continuous zero-padded QuickStar indices", () => {
    expect(formatExportOrder(0)).toBe("01");
    expect(formatExportOrder(4)).toBe("05");
    expect(formatExportOrder(8)).toBe("09");
    expect(formatExportOrder(9)).toBe("10");
  });
});

describe("getResultPanelLayout", () => {
  it("matches X1 163 px tiles at 342 px content width (390 dp phone)", () => {
    expect(
      getResultPanelLayout({
        availableHeight: 488,
        availableWidth: 342,
        itemCount: 9,
      }),
    ).toEqual({
      columnGap: RESULT_GRID_GAP,
      columns: 2,
      gridWidth: 342,
      rowGap: RESULT_GRID_GAP,
      tileSize: 163,
    });
  });

  it("uses one centered well-proportioned column for a single exported tile", () => {
    const layout = getResultPanelLayout({
      availableHeight: 488,
      availableWidth: 342,
      itemCount: 1,
    });
    expect(layout.columns).toBe(1);
    expect(layout.tileSize).toBe(212);
  });

  it("caps a single tile on short viewports so it stays visible without clipping", () => {
    const layout = getResultPanelLayout({
      availableHeight: 200,
      availableWidth: 342,
      itemCount: 1,
    });
    expect(layout.columns).toBe(1);
    expect(layout.tileSize).toBe(152);
  });

  it("keeps two columns on narrow 320 dp phones (272 px content width) and wide 600 dp screens", () => {
    expect(
      getResultPanelLayout({
        availableHeight: 420,
        availableWidth: 272,
        itemCount: 5,
      }).tileSize,
    ).toBe(128);

    expect(
      getResultPanelLayout({
        availableHeight: 620,
        availableWidth: 472,
        itemCount: 4,
      }).tileSize,
    ).toBe(228);
  });
});
