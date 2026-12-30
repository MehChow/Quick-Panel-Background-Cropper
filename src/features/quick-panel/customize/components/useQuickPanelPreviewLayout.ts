import { useState } from "react";
import { type LayoutChangeEvent, useWindowDimensions } from "react-native";
import type { ButtonIdentifierAppearance } from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonIdentifierPositions } from "../../model/button-identifier-layout";
import type {
  ImageTransform,
  PickedImage,
  QuickPanelPreset,
} from "../../model/types";
import { getCustomizePreviewDisplayFrame } from "../preview-geometry";
import type { AnimatedButtonIdentifierAppearance } from "./button-identifier-animated-appearance";

export interface QuickPanelPreviewProps {
  animatedButtonIdentifierAppearance?: AnimatedButtonIdentifierAppearance;
  buttonIdentifierAppearance: ButtonIdentifierAppearance;
  buttonPanelOpacity: number;
  identifierPositions: ButtonIdentifierPositions;
  interactive?: boolean;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  image: PickedImage;
  previewUri: string;
  preset: QuickPanelPreset;
  showAppGradientBackground?: boolean;
  transform: ImageTransform;
  onAdjustingChange: (isAdjusting: boolean) => void;
  onTransformChange: (transform: ImageTransform) => void;
  maxHeight?: number;
}

export function useQuickPanelPreviewLayout(preset: QuickPanelPreset, maxHeight?: number) {
  const { width, height } = useWindowDimensions();
  const [containerWidth, setContainerWidth] = useState(0);
  const previewFrame = getCustomizePreviewDisplayFrame(preset);
  const previewRatio = previewFrame.width / previewFrame.height;
  const previewWidth = Math.min(
    Math.max(0, containerWidth || width),
    (maxHeight ?? height * 0.46) * previewRatio,
  );
  const onContainerLayout = (event: LayoutChangeEvent) => {
    setContainerWidth(event.nativeEvent.layout.width);
  };

  return { onContainerLayout, previewFrame, previewRatio, previewWidth };
}
