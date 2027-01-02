import { useAppTheme } from "@/theme";
import { Image } from "expo-image";
import type { RefObject } from "react";
import { View, type ViewInstance } from "react-native";
import type { PanelRect, PickedImage } from "../../../model/types";
import { previewStroke, type CalibrationAreaLayout } from "../calibration-area-geometry";

interface CalibrationAreaPreviewCardProps {
  cardRef: RefObject<ViewInstance | null>;
  crop: PanelRect;
  previewSize: CalibrationAreaLayout;
  screenshot: PickedImage;
}

export function CalibrationAreaPreviewCard({
  cardRef,
  crop,
  previewSize,
  screenshot,
}: CalibrationAreaPreviewCardProps) {
  const { calibration, radii } = useAppTheme();
  const dimensions = {
    height: previewSize.height,
    width: previewSize.width,
  };

  return (
    <View
      ref={cardRef}
      accessible={false}
      style={dimensions}
      testID="calibration-area-preview-card"
    >
      <View
        style={{ ...dimensions, overflow: "hidden", borderRadius: radii.small }}
        testID="calibration-area-preview-clip"
      >
        <Image
          accessible={false}
          contentFit="fill"
          source={{ uri: screenshot.uri }}
          style={{
            height: screenshot.height * previewSize.scale,
            left: -crop.x * previewSize.scale,
            position: "absolute",
            top: -crop.y * previewSize.scale,
            width: screenshot.width * previewSize.scale,
          }}
          testID="calibration-area-preview-image"
        />
      </View>
      <View
        style={{
          position: "absolute",
          inset: -previewStroke,
          borderRadius: radii.small + previewStroke,
          borderWidth: previewStroke,
          borderColor: calibration.overlay.outer,
        }}
        pointerEvents="none"
        testID="calibration-area-preview-frame"
      />
    </View>
  );
}
