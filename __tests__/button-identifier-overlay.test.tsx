import { ButtonIdentifierOverlay } from "@/features/quick-panel/customize/components/ButtonIdentifierOverlay";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

jest.mock("@react-native-vector-icons/lucide", () => {
  const React = jest.requireActual("react");
  const { Text } = jest.requireActual("react-native");
  return {
    Lucide: ({ name, ...props }: { name: string }) =>
      React.createElement(Text, { ...props, testID: "mock-lucide" }, name),
  };
});

const bounds = { x: 0, y: 0, width: 100, height: 50 };

async function renderOverlay(
  columnSpan: number,
  rowSpan: number,
  positions = { horizontal: 0.5, vertical: 0.5 },
  onPositionReady?: () => void,
  overlayBounds = bounds,
  contentMode: "both" | "icon" | "none" = "both",
) {
  return await render(
    <ButtonIdentifierOverlay
      backgroundTheme="dark"
      bounds={overlayBounds}
      contentMode={contentMode}
      identifier={{
        columnSpan,
        rowSpan,
        iconName: "wifi",
        referenceCellSize: 50,
      }}
      label="Wi-Fi"
      onPositionReady={onPositionReady}
      opacity={0.7}
      positions={positions}
      referenceCellSize={50}
    />,
  );
}

describe("ButtonIdentifierOverlay", () => {
  it("renders an icon without text in Icon mode", async () => {
    const screen = await renderOverlay(4, 1, undefined, undefined, bounds, "icon");

    expect(screen.getByTestId("button-identifier-icon-background")).toBeTruthy();
    expect(screen.queryByTestId("button-identifier-label")).toBeNull();
  });

  it("renders no identifier content in None mode", async () => {
    const screen = await renderOverlay(4, 1, undefined, undefined, bounds, "none");

    expect(screen.queryByTestId("button-identifier-icon-background")).toBeNull();
    expect(screen.queryByTestId("button-identifier-label")).toBeNull();
  });

  it("removes corner text in Icon mode", async () => {
    const screen = await renderOverlay(3, 3, undefined, undefined, bounds, "icon");

    expect(screen.getByTestId("button-identifier-icon-background")).toBeTruthy();
    expect(screen.queryByTestId("button-identifier-label")).toBeNull();
  });
  it("centers a 1x1 icon and omits the label", async () => {
    const screen = await renderOverlay(1, 1);
    const iconBackground = screen.getByTestId("button-identifier-icon-background");
    const icon = screen.getByTestId("mock-lucide");

    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-content").props.style,
    )).toMatchObject({ alignItems: "center", justifyContent: "center" });
    expect(StyleSheet.flatten(iconBackground.props.style)).toMatchObject({
      alignItems: "center",
      backgroundColor: "#666666",
      borderRadius: 29.75 / 2,
      height: 29.75,
      justifyContent: "center",
      width: 29.75,
    });
    expect(icon.props.size).toBe(17);
    expect(screen.queryByTestId("button-identifier-label")).toBeNull();
  });

  it("uses the selected light circle without changing the black glyph", async () => {
    const screen = await render(
      <ButtonIdentifierOverlay
        backgroundTheme="light"
        bounds={bounds}
        identifier={{
          columnSpan: 1,
          rowSpan: 1,
          iconName: "wifi",
          referenceCellSize: 50,
        }}
        label="Wi-Fi"
        opacity={0.7}
        positions={{ horizontal: 0.5, vertical: 0.5 }}
        referenceCellSize={50}
        color="#000000"
      />,
    );
    const background = screen.getByTestId("button-identifier-icon-background");
    const icon = screen.getByTestId("mock-lucide");

    expect(StyleSheet.flatten(background.props.style)).toMatchObject({
      backgroundColor: "#FFFFFF",
    });
    expect(icon.props.color).toBe("#000000");
  });

  it("keeps a dark circle when the HEX color changes", async () => {
    const screen = await render(
      <ButtonIdentifierOverlay
        backgroundTheme="dark"
        bounds={bounds}
        color="#000000"
        identifier={{
          columnSpan: 1,
          rowSpan: 1,
          iconName: "wifi",
          referenceCellSize: 50,
        }}
        label="Wi-Fi"
        opacity={0.7}
        positions={{ horizontal: 0.5, vertical: 0.5 }}
        referenceCellSize={50}
      />,
    );

    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-icon-background").props.style,
    )).toMatchObject({ backgroundColor: "#666666" });
    expect(screen.getByTestId("mock-lucide").props.color).toBe("#000000");
  });

  it.each([
    ["light", "#FFFFFF"],
    ["dark", "#666666"],
  ] as const)(
    "keeps the %s label on its fixed theme when the glyph color changes",
    async (backgroundTheme, expectedLabelColor) => {
      const screen = await render(
        <ButtonIdentifierOverlay
          backgroundTheme={backgroundTheme}
          bounds={bounds}
          color="#E3FFF6"
          identifier={{
            columnSpan: 4,
            rowSpan: 1,
            iconName: "wifi",
            referenceCellSize: 50,
          }}
          label="Wi-Fi"
          opacity={0.7}
          positions={{ horizontal: 0.5, vertical: 0.5 }}
          referenceCellSize={50}
        />,
      );

      expect(screen.getByTestId("mock-lucide").props.color).toBe("#E3FFF6");
      expect(StyleSheet.flatten(
        screen.getByTestId("button-identifier-label").props.style,
      )).toMatchObject({ color: expectedLabelColor });
    },
  );

  it("moves a one-column icon while preserving horizontal centering", async () => {
    const screen = await renderOverlay(1, 3, { horizontal: 0.5, vertical: 1 });
    const contentStyle = StyleSheet.flatten(
      screen.getByTestId("button-identifier-movable-content").props.style,
    );

    expect(contentStyle).toMatchObject({
      alignItems: "center",
      height: 29.75,
      left: 0,
      top: 13.25,
      width: 100,
    });
    expect(screen.queryByTestId("button-identifier-label")).toBeNull();
  });

  it("left-centers a one-row icon with a fitted localized label", async () => {
    const screen = await renderOverlay(4, 1);
    const label = screen.getByTestId("button-identifier-label");

    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-movable-content").props.style,
    )).toMatchObject({ alignItems: "center", flexDirection: "row" });
    expect(label.props.children).toBe("Wi-Fi");
    expect(label.props).toMatchObject({
      adjustsFontSizeToFit: true,
      allowFontScaling: false,
      ellipsizeMode: "tail",
      minimumFontScale: 0.7,
      numberOfLines: 1,
    });
  });

  it("keeps a horizontal identifier hidden until its content is measured", async () => {
    const screen = await renderOverlay(4, 1);
    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-overlay").props.style,
    ).opacity).toBe(0);

    await fireEvent(screen.getByTestId("button-identifier-movable-content"), "layout", {
      nativeEvent: { layout: { height: 20, width: 40, x: 0, y: 0 } },
    });

    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-overlay").props.style,
    ).opacity).toBe(0.7);
  });

  it("remeasures horizontal content when the mode changes", async () => {
    const screen = await renderOverlay(4, 1, { horizontal: 1, vertical: 0.5 });
    const createOverlay = (contentMode: "both" | "icon") => (
      <ButtonIdentifierOverlay
        backgroundTheme="dark"
        bounds={bounds}
        contentMode={contentMode}
        identifier={{
          columnSpan: 4,
          rowSpan: 1,
          iconName: "wifi",
          referenceCellSize: 50,
        }}
        label="Wi-Fi"
        opacity={0.7}
        positions={{ horizontal: 1, vertical: 0.5 }}
        referenceCellSize={50}
      />
    );

    await fireEvent(screen.getByTestId("button-identifier-movable-content"), "layout", {
      nativeEvent: { layout: { height: 20, width: 40, x: 0, y: 0 } },
    });
    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-movable-content").props.style,
    )).toMatchObject({ left: 7, transform: [{ translateX: 46 }] });

    await screen.rerender(createOverlay("icon"));
    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-overlay").props.style,
    ).opacity).toBe(0);

    await fireEvent(screen.getByTestId("button-identifier-movable-content"), "layout", {
      nativeEvent: { layout: { height: 20, width: 30, x: 0, y: 0 } },
    });
    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-movable-content").props.style,
    )).toMatchObject({ left: 7, transform: [{ translateX: 56 }] });

    await screen.rerender(createOverlay("both"));
    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-overlay").props.style,
    ).opacity).toBe(0);
  });

  it("moves a measured horizontal icon-and-label group together", async () => {
    const screen = await renderOverlay(4, 1, { horizontal: 0.5, vertical: 0.5 });
    const content = screen.getByTestId("button-identifier-movable-content");

    await fireEvent(content, "layout", {
      nativeEvent: { layout: { height: 20, width: 40, x: 0, y: 0 } },
    });

    expect(StyleSheet.flatten(content.props.style)).toMatchObject({
      left: 7,
      transform: [{ translateX: 23 }],
    });
  });

  it.each([
    [4, 1, true, true],
    [1, 3, false, true],
    [1, 1, false, false],
    [2, 2, true, false],
    [2, 3, true, false],
    [3, 2, true, false],
    [3, 3, true, false],
  ] as const)(
    "%sx%s resolves label=%s movable=%s",
    async (columnSpan, rowSpan, hasLabel, isMovable) => {
      const screen = await renderOverlay(columnSpan, rowSpan);
      expect(Boolean(screen.queryByTestId("button-identifier-label"))).toBe(hasLabel);
      expect(Boolean(screen.queryByTestId(
        "button-identifier-movable-content",
      ))).toBe(isMovable);
    },
  );

  it("anchors a corner icon top-left and its label bottom-right", async () => {
    const screen = await renderOverlay(3, 3);
    const contentStyle = StyleSheet.flatten(
      screen.getByTestId("button-identifier-content").props.style,
    );
    const labelStyle = StyleSheet.flatten(
      screen.getByTestId("button-identifier-label").props.style,
    );

    expect(contentStyle).toMatchObject({
      alignItems: "flex-start",
      flex: 1,
      justifyContent: "space-between",
      paddingHorizontal: 7,
      paddingVertical: 7,
    });
    expect(labelStyle).toMatchObject({
      alignSelf: "flex-end",
      marginBottom: 2,
      marginRight: 2,
      maxWidth: 84,
    });
  });

  it("keeps canonical icon and text metrics across panel sizes", async () => {
    const horizontal = await renderOverlay(4, 1);
    const horizontalIcon = horizontal.getByTestId("mock-lucide").props.size;
    const horizontalText = StyleSheet.flatten(
      horizontal.getByTestId("button-identifier-label").props.style,
    ).fontSize;
    await horizontal.unmount();

    const vertical = await renderOverlay(1, 3);
    expect(vertical.getByTestId("mock-lucide").props.size).toBe(horizontalIcon);
    await vertical.unmount();

    const corner = await renderOverlay(3, 3);
    expect(corner.getByTestId("mock-lucide").props.size).toBe(horizontalIcon);
    expect(StyleSheet.flatten(
      corner.getByTestId("button-identifier-label").props.style,
    ).fontSize).toBe(horizontalText);
  });

  it("reports horizontal readiness only after measured placement commits", async () => {
    const onPositionReady = jest.fn();
    const screen = await renderOverlay(4, 1, undefined, onPositionReady);

    expect(onPositionReady).not.toHaveBeenCalled();
    await fireEvent(screen.getByTestId("button-identifier-movable-content"), "layout", {
      nativeEvent: { layout: { height: 20, width: 40, x: 0, y: 0 } },
    });
    await waitFor(() => expect(onPositionReady).toHaveBeenCalled());
  });

  it("renders shadow-free labels and icons with fixed non-scaled typography", async () => {
    const screen = await renderOverlay(4, 1);
    const labelStyle = StyleSheet.flatten(
      screen.getByTestId("button-identifier-label").props.style,
    );
    const iconStyle = StyleSheet.flatten(
      screen.getByTestId("mock-lucide").props.style,
    );

    expect(labelStyle.textShadowColor).toBeUndefined();
    expect(labelStyle.textShadowOffset).toBeUndefined();
    expect(labelStyle.textShadowRadius).toBeUndefined();
    expect(labelStyle).toMatchObject({
      fontFamily: "Inter",
      fontSize: 9,
      fontWeight: "600",
    });
    expect(labelStyle.lineHeight).toBeCloseTo(10.8);
    expect(screen.getByTestId("button-identifier-label").props).toMatchObject({
      allowFontScaling: false,
      maxFontSizeMultiplier: 1,
    });
    expect(iconStyle?.textShadowColor).toBeUndefined();
  });

  it("rejects stale layout measurements after rapid content changes and ignores non-positive widths", async () => {
    const onPositionReady = jest.fn();
    const createOverlay = (contentMode: "both" | "icon") => (
      <ButtonIdentifierOverlay
        backgroundTheme="dark"
        bounds={bounds}
        contentMode={contentMode}
        identifier={{
          columnSpan: 4,
          rowSpan: 1,
          iconName: "wifi",
          referenceCellSize: 50,
        }}
        label="Wi-Fi"
        onPositionReady={onPositionReady}
        opacity={0.7}
        positions={{ horizontal: 1, vertical: 0.5 }}
        referenceCellSize={50}
      />
    );
    const screen = await render(createOverlay("both"));
    const staleOnLayout = screen.getByTestId("button-identifier-movable-content").props.onLayout;

    await screen.rerender(createOverlay("icon"));
    await screen.rerender(createOverlay("both"));
    await screen.rerender(createOverlay("icon"));

    // Late callback from the earlier "both" render must be rejected.
    staleOnLayout({ nativeEvent: { layout: { height: 20, width: 40, x: 0, y: 0 } } });
    expect(onPositionReady).not.toHaveBeenCalled();
    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-overlay").props.style,
    ).opacity).toBe(0);

    // Zero or negative widths must also be rejected.
    await fireEvent(screen.getByTestId("button-identifier-movable-content"), "layout", {
      nativeEvent: { layout: { height: 20, width: 0, x: 0, y: 0 } },
    });
    expect(onPositionReady).not.toHaveBeenCalled();
    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-overlay").props.style,
    ).opacity).toBe(0);

    // Valid measurement for the active Icon mode commits readiness.
    await fireEvent(screen.getByTestId("button-identifier-movable-content"), "layout", {
      nativeEvent: { layout: { height: 20, width: 30, x: 0, y: 0 } },
    });
    await waitFor(() => expect(onPositionReady).toHaveBeenCalledTimes(1));
    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-overlay").props.style,
    ).opacity).toBe(0.7);
  });

  it("places icon and label symmetrically Apart with safe per-label capping and fires readiness", async () => {
    const onPositionReady = jest.fn();
    const wideBounds = { x: 0, y: 0, width: 140, height: 70 };
    const screen = await render(
      <ButtonIdentifierOverlay
        backgroundTheme="light"
        bounds={wideBounds}
        contentMode="both"
        identifier={{
          columnSpan: 2,
          rowSpan: 1,
          iconName: "wifi",
          referenceCellSize: 70,
        }}
        label="Screen rotation"
        onPositionReady={onPositionReady}
        opacity={0.7}
        positions={{
          arrangement: "apart",
          horizontal: 0.12,
          horizontalPadding: 1,
          vertical: 0.65,
        }}
        referenceCellSize={70}
      />,
    );

    expect(onPositionReady).not.toHaveBeenCalled();
    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-overlay").props.style,
    ).opacity).toBe(0);

    await fireEvent(screen.getByTestId("button-identifier-movable-content"), "layout", {
      nativeEvent: { layout: { height: 15, width: 60, x: 0, y: 0 } },
    });
    await waitFor(() => expect(onPositionReady).toHaveBeenCalledTimes(1));

    const iconStyle = StyleSheet.flatten(
      screen.getByTestId("button-identifier-apart-icon").props.style,
    );
    const labelWrapStyle = StyleSheet.flatten(
      screen.getByTestId("button-identifier-movable-content").props.style,
    );
    expect(iconStyle).toMatchObject({ left: 0, transform: [{ translateX: 16.375 }] });
    expect(labelWrapStyle).toMatchObject({ right: 0, transform: [{ translateX: -16.375 }] });
    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-label").props.style,
    )).toMatchObject({ textAlign: "right" });
  });

  it("scales down overflowing Apart labels programmatically on Android without dropping words", async () => {
    const wideBounds = { x: 0, y: 0, width: 140, height: 70 };
    const screen = await render(
      <ButtonIdentifierOverlay
        backgroundTheme="light"
        bounds={wideBounds}
        contentMode="both"
        identifier={{
          columnSpan: 2,
          rowSpan: 1,
          iconName: "wifi",
          referenceCellSize: 70,
        }}
        label="Eye Comfort Shield"
        opacity={0.7}
        positions={{
          arrangement: "apart",
          horizontal: 0.5,
          horizontalPadding: 1,
          vertical: 0.5,
        }}
        referenceCellSize={70}
      />,
    );

    await fireEvent(screen.getByTestId("button-identifier-movable-content"), "layout", {
      nativeEvent: { layout: { height: 15, width: 100, x: 0, y: 0 } },
    });

    const labelStyle = StyleSheet.flatten(
      screen.getByTestId("button-identifier-label").props.style,
    );
    expect(labelStyle.fontSize).toBeLessThan(12.6);
    expect(labelStyle.fontSize).toBeGreaterThanOrEqual(12.6 * 0.7);
    const iconTranslate = (
      StyleSheet.flatten(screen.getByTestId("button-identifier-apart-icon").props.style)
        .transform as { translateX: number }[]
    )[0].translateX;
    expect(iconTranslate).toBeGreaterThanOrEqual(5.6);
  });

  it("keeps Icon-only horizontal placement free of an invisible label even when arrangement is Apart", async () => {
    const screen = await renderOverlay(
      4,
      1,
      { arrangement: "apart", horizontal: 1, horizontalPadding: 0.35, vertical: 0.5 } as { horizontal: number; vertical: number },
      undefined,
      bounds,
      "icon",
    );

    expect(screen.queryByTestId("button-identifier-apart-icon")).toBeNull();
    expect(screen.queryByTestId("button-identifier-label")).toBeNull();
    await fireEvent(screen.getByTestId("button-identifier-movable-content"), "layout", {
      nativeEvent: { layout: { height: 29.75, width: 29.75, x: 0, y: 0 } },
    });
    // Icon-only uses horizontal=1 inside inset=7 -> left = 100 - 7 - 29.75 = 63.25 -> translateX = 56.25.
    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-movable-content").props.style,
    )).toMatchObject({ left: 7, transform: [{ translateX: 56.25 }] });
  });

  it("remeasures and rejects stale measurements when switching between Together and Apart", async () => {
    const onPositionReady = jest.fn();
    const createOverlay = (arrangement: "together" | "apart") => (
      <ButtonIdentifierOverlay
        backgroundTheme="dark"
        bounds={{ x: 0, y: 0, width: 280, height: 70 }}
        contentMode="both"
        identifier={{
          columnSpan: 4,
          rowSpan: 1,
          iconName: "wifi",
          referenceCellSize: 70,
        }}
        label="Wi-Fi"
        onPositionReady={onPositionReady}
        opacity={0.7}
        positions={{
          arrangement,
          horizontal: 0.12,
          horizontalPadding: 0.35,
          vertical: 0.5,
        }}
        referenceCellSize={70}
      />
    );
    const screen = await render(createOverlay("together"));
    const staleTogetherOnLayout = screen.getByTestId("button-identifier-movable-content").props.onLayout;

    await screen.rerender(createOverlay("apart"));
    staleTogetherOnLayout({ nativeEvent: { layout: { height: 42, width: 80, x: 0, y: 0 } } });
    expect(onPositionReady).not.toHaveBeenCalled();

    await fireEvent(screen.getByTestId("button-identifier-movable-content"), "layout", {
      nativeEvent: { layout: { height: 15, width: 33, x: 0, y: 0 } },
    });
    await waitFor(() => expect(onPositionReady).toHaveBeenCalledTimes(1));
    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-apart-icon").props.style,
    )).toMatchObject({ transform: [{ translateX: expect.closeTo(13.93, 2) }] });
  });
});
