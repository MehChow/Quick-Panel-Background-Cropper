import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import type { ImageTransform, PickedImage } from "../../model/types";
import { getPanelImageTransform } from "../panel-image-transform";

interface PreviewPanelImageProps {
  image: PickedImage;
  opacity: number;
  panelX: number;
  panelY: number;
  previewScale: SharedValue<number> | number;
  previewUri: string;
  transform: SharedValue<ImageTransform> | ImageTransform;
}

const MAX_PREVIEW_LAYOUT_EDGE = 360;

export function getPreviewImageLayoutBox(width: number, height: number) {
  const longEdge = Math.max(width, height);
  const scaleFactor = longEdge > MAX_PREVIEW_LAYOUT_EDGE
    ? MAX_PREVIEW_LAYOUT_EDGE / longEdge
    : 1;
  return {
    height: height * scaleFactor,
    scaleFactor,
    width: width * scaleFactor,
  };
}

function imageTransformStyle(
  panelX: number,
  panelY: number,
  previewScale: number,
  transform: ImageTransform,
  layoutScaleFactor: number,
) {
  "worklet";
  const placement = getPanelImageTransform({ panelX, panelY, previewScale, transform });
  return { transform: [
    { translateX: placement.translateX },
    { translateY: placement.translateY },
    { scale: placement.scale / layoutScaleFactor },
  ] };
}

// Keep image work independent of identifier appearance and position updates.
// Cap the native layout box to MAX_PREVIEW_LAYOUT_EDGE dp so high-resolution
// photos do not allocate multi-thousand-pixel offscreen render targets per panel.
export function PreviewPanelImage(props: PreviewPanelImageProps) {
  const layoutBox = getPreviewImageLayoutBox(props.image.width, props.image.height);
  const content = <Image
    cachePolicy="memory-disk"
    contentFit="fill"
    source={{ uri: props.previewUri }}
    style={{ height: layoutBox.height, opacity: props.opacity, width: layoutBox.width }}
  />;
  if (typeof props.previewScale === "number" && !("get" in props.transform)) {
    return <View style={[styles.image, imageTransformStyle(
      props.panelX, props.panelY, props.previewScale, props.transform, layoutBox.scaleFactor,
    )]}>{content}</View>;
  }
  return (
    <AnimatedPreviewImageFrame
      {...props}
      layoutScaleFactor={layoutBox.scaleFactor}
    >
      {content}
    </AnimatedPreviewImageFrame>
  );
}

interface AnimatedPreviewImageFrameProps extends PreviewPanelImageProps {
  layoutScaleFactor: number;
}

function AnimatedPreviewImageFrame({
  children, layoutScaleFactor, panelX, panelY, previewScale, transform,
}: React.PropsWithChildren<AnimatedPreviewImageFrameProps>) {
  const imageStyle = useAnimatedStyle(() => imageTransformStyle(
    panelX,
    panelY,
    typeof previewScale === "number" ? previewScale : previewScale.get(),
    "get" in transform ? transform.get() : transform,
    layoutScaleFactor,
  ));
  return <Animated.View style={[styles.image, imageStyle]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  image: {
    left: 0,
    position: "absolute",
    top: 0,
    transformOrigin: [0, 0, 0],
  },
});
