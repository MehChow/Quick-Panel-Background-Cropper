import { PanelSlice } from "@/features/quick-panel/customize/components/PanelSlice";
import { ExportSurface } from "@/features/quick-panel/customize/components/ExportSurface";
import {
  getPreviewImageLayoutBox,
  PreviewPanelImage,
} from "@/features/quick-panel/customize/components/PreviewPanelImage";
import { getPanelImageTransform } from "@/features/quick-panel/customize/panel-image-transform";
import type {
  ImageTransform,
  PanelDefinition,
} from "@/features/quick-panel/model/types";
import en from "@/../i18next/locales/en";
import zh from "@/../i18next/locales/zh";
import { render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import type { SharedValue } from "react-native-reanimated";
import * as Reanimated from "react-native-reanimated";

jest.mock("expo-image", () => {
  const React = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");

  return {
    Image: (props: Record<string, unknown>) =>
      React.createElement(View, { ...props, testID: "expo-image" }),
  };
});

jest.mock(
  "@/features/quick-panel/customize/components/PanelOverlay",
  () => ({ PanelOverlay: () => null }),
);

const image = { height: 200, uri: "file:///background.png", width: 100 };
const transform = { scale: 1, x: 0, y: 0 };
const sharedTransform = {
  get: () => transform,
  set: jest.fn(),
  value: transform,
} as unknown as SharedValue<ImageTransform>;
const previewScale = {
  get: () => 1,
  set: jest.fn(),
  value: 1,
} as unknown as SharedValue<number>;

function createPanel(family: PanelDefinition["family"]): PanelDefinition {
  return {
    buttonIdentifier: family === "button"
      ? {
        columnSpan: 1,
        rowSpan: 1,
        iconName: "wifi",
        referenceCellSize: 80,
      }
      : undefined,
    family,
    fileName: `${family}.png`,
    id: family === "button" ? "button-1" : "brightness",
    label: family,
    rect: { height: 80, radius: 16, width: 80, x: 10, y: 20 },
  };
}

describe("panel image intensity", () => {
  it.each([false, true])("preserves source coordinates and subscribes only for interactive images: %s", async (interactive) => {
    const animation = jest.spyOn(Reanimated, "useAnimatedStyle");
    const placement = { x: -30, y: 40, scale: 2 };
    const inputTransform = interactive
      ? { get: () => placement } as SharedValue<ImageTransform>
      : placement;
    try {
      const screen = await render(<PanelSlice
        buttonPanelOpacity={0.63}
        image={image}
        identifierPositions={{ horizontal: 0.5, vertical: 0.5 }}
        layoutScale={0.5}
        originX={0}
        originY={0}
        panel={createPanel("button")}
        previewScale={0.5}
        previewUri="file:///preview.png"
        showOverlay={false}
        buttonIdentifierContentMode="none"
        transform={inputTransform}
      />);
      expect(animation).toHaveBeenCalledTimes(interactive ? 1 : 0);
      const previewImage = screen.getByTestId("expo-image");
      let frame = previewImage.parent;
      while (frame && !StyleSheet.flatten(frame.props.style)?.transformOrigin) {
        frame = frame.parent;
      }
      expect(StyleSheet.flatten(frame?.props.style)).toMatchObject({
        transformOrigin: [0, 0, 0],
        transform: [{ translateX: -20 }, { translateY: 10 }, { scale: 1 }],
      });
    } finally {
      animation.mockRestore();
    }
  });

  it("previews Controls at 50% image opacity without a black overlay", async () => {
    const screen = await render(
      <PanelSlice
        buttonPanelOpacity={0.78}
        image={image}
        identifierPositions={{ horizontal: 0.5, vertical: 0.5 }}
        layoutScale={1}
        originX={0}
        originY={0}
        panel={createPanel("control")}
        previewScale={previewScale}
        previewUri="file:///preview.png"
        showOverlay={false}
        buttonIdentifierContentMode="both"
        transform={sharedTransform}
      />,
    );

    expect(StyleSheet.flatten(screen.getByTestId("expo-image").props.style)).toMatchObject({
      opacity: 0.5,
    });
    expect(
      screen.container.queryAll(
        (node) => node.props.className === "absolute inset-0 bg-black/10",
      ),
    ).toHaveLength(0);
  });

  it("keeps Button preview opacity driven by the slider value", async () => {
    const screen = await render(
      <PanelSlice
        buttonPanelOpacity={0.63}
        image={image}
        identifierPositions={{ horizontal: 0.5, vertical: 0.5 }}
        layoutScale={1}
        originX={0}
        originY={0}
        panel={createPanel("button")}
        previewScale={previewScale}
        previewUri="file:///preview.png"
        showOverlay={false}
        buttonIdentifierContentMode="both"
        transform={sharedTransform}
      />,
    );

    const previewImage = screen.getByTestId("expo-image");
    expect(StyleSheet.flatten(previewImage.props.style)).toMatchObject({
      opacity: 0.63,
    });
    expect(previewImage.props.source).toEqual({ uri: "file:///preview.png" });
    expect(previewImage.props.cachePolicy).toBe("memory-disk");
  });

  it("keeps image coordinates independent from the decorative panel border", async () => {
    const screen = await render(
      <PanelSlice
        buttonPanelOpacity={0.63}
        image={image}
        identifierPositions={{ horizontal: 0.5, vertical: 0.5 }}
        layoutScale={1}
        originX={0}
        originY={0}
        panel={createPanel("control")}
        previewScale={previewScale}
        previewUri="file:///preview.png"
        showOverlay={false}
        buttonIdentifierContentMode="both"
        transform={sharedTransform}
      />,
    );
    const panelSlice = screen.getByTestId("panel-slice-brightness");
    const frame = screen.getByTestId("panel-slice-frame-brightness");

    expect(StyleSheet.flatten(panelSlice.props.style).borderWidth).toBeUndefined();
    expect(frame.props.pointerEvents).toBe("none");
    expect(frame.props.className).toContain("absolute inset-0");
    expect(StyleSheet.flatten(frame.props.style)).toMatchObject({
      borderColor: "rgba(255,255,255,0.9)",
      borderRadius: 32,
      borderWidth: 1,
    });
  });

  it("keeps Controls exports fully opaque", async () => {
    const screen = await render(
      <ExportSurface
        buttonPanelOpacity={0.63}
        image={image}
        identifierPositions={{ horizontal: 0.5, vertical: 0.5 }}
        onIdentifierPositionReady={jest.fn()}
        onImageLoad={jest.fn()}
        panel={createPanel("control")}
        side={100}
        buttonIdentifierContentMode="both"
        transform={transform}
      />,
    );

    const exportImage = screen.getByTestId("expo-image");
    expect(StyleSheet.flatten(exportImage.props.style)).toMatchObject({
      opacity: 1,
    });
    expect(exportImage.props.cachePolicy).toBe("memory-disk");
  });

  it("applies the slider value to Button exports", async () => {
    const screen = await render(
      <ExportSurface
        buttonPanelOpacity={0.63}
        image={image}
        identifierPositions={{ horizontal: 0.5, vertical: 0.5 }}
        onIdentifierPositionReady={jest.fn()}
        onImageLoad={jest.fn()}
        panel={createPanel("button")}
        side={100}
        buttonIdentifierContentMode="both"
        transform={transform}
      />,
    );

    expect(StyleSheet.flatten(screen.getByTestId("expo-image").props.style)).toMatchObject({
      opacity: 0.63,
    });
  });

  it("scales the shared identifier reference through the export square", async () => {
    const panel: PanelDefinition = {
      ...createPanel("button"),
      rect: { height: 300, radius: 0, width: 300, x: 0, y: 0 },
      buttonIdentifier: {
        columnSpan: 3,
        iconName: "zap",
        referenceCellSize: 100,
        rowSpan: 3,
      },
    };
    const screen = await render(
      <ExportSurface
        buttonPanelOpacity={0.63}
        image={image}
        identifierPositions={{ horizontal: 0.5, vertical: 0.5 }}
        onIdentifierPositionReady={jest.fn()}
        onImageLoad={jest.fn()}
        panel={panel}
        side={512}
        buttonIdentifierContentMode="both"
        transform={transform}
      />,
    );

    expect(StyleSheet.flatten(
      screen.getByTestId("button-identifier-icon-container").props.style,
    )).toMatchObject({ height: 101.547, width: 101.547 });
  });

  it("caps high-resolution preview image layout boxes while keeping working-image transform exact", async () => {
    expect(getPreviewImageLayoutBox(240, 320)).toEqual({
      height: 320,
      scaleFactor: 1,
      width: 240,
    });

    const portraitBox = getPreviewImageLayoutBox(1152, 2048);
    expect(portraitBox.height).toBe(360);
    expect(portraitBox.width).toBeCloseTo(202.5, 4);
    expect(portraitBox.scaleFactor).toBeCloseTo(360 / 2048, 6);

    const hiResImage = { height: 2048, uri: "file:///working.jpg", width: 1152 };
    const panelTransform = { scale: 0.42, x: -35, y: 18 };
    const previewScale = 0.55;
    const expected = getPanelImageTransform({
      panelX: 24,
      panelY: 80,
      previewScale,
      transform: panelTransform,
    });

    const screen = await render(
      <PreviewPanelImage
        image={hiResImage}
        opacity={0.6}
        panelX={24}
        panelY={80}
        previewScale={previewScale}
        previewUri="file:///preview.png"
        transform={panelTransform}
      />,
    );

    const previewImage = screen.getByTestId("expo-image");
    const imgStyle = StyleSheet.flatten(previewImage.props.style);
    const wrapperStyle = StyleSheet.flatten(previewImage.parent?.props.style);
    const transforms = wrapperStyle.transform as Record<string, number>[];
    const appliedScale = transforms.find((t) => "scale" in t)?.scale ?? 0;
    const appliedX = transforms.find((t) => "translateX" in t)?.translateX ?? 0;
    const appliedY = transforms.find((t) => "translateY" in t)?.translateY ?? 0;

    expect(Math.max(imgStyle.width as number, imgStyle.height as number)).toBeLessThanOrEqual(360);
    expect(appliedX).toBeCloseTo(expected.translateX, 6);
    expect(appliedY).toBeCloseTo(expected.translateY, 6);
    expect((imgStyle.width as number) * appliedScale).toBeCloseTo(
      hiResImage.width * expected.scale,
      5,
    );
    expect((imgStyle.height as number) * appliedScale).toBeCloseTo(
      hiResImage.height * expected.scale,
      5,
    );
  });

  it("describes the slider as Button image intensity in both locales", () => {
    expect(en.translation.customize.buttonPanelOpacity).toBe(
      "Button image intensity",
    );
    expect(zh.translation.customize.buttonPanelOpacity).toBe("按鈕圖片強度");
  });
});
