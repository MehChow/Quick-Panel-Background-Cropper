import { useState } from "react";
import { type LayoutChangeEvent, View } from "react-native";
import { type QuickPanelPreviewProps, useQuickPanelPreviewLayout } from "./useQuickPanelPreviewLayout";
import { QuickPanelPreviewStage } from "./QuickPanelPreviewStage";

export function StaticQuickPanelPreview({
  animatedButtonIdentifierAppearance,
  buttonIdentifierAppearance,
  buttonPanelOpacity,
  identifierPositions,
  image,
  maxHeight,
  preset,
  previewUri,
  showAppGradientBackground = false,
  buttonIdentifierContentMode,
  transform,
}: Omit<QuickPanelPreviewProps, "interactive">) {
  const { onContainerLayout, previewFrame, previewRatio, previewWidth } =
    useQuickPanelPreviewLayout(preset, maxHeight);
  const [layoutScale, setLayoutScale] = useState<number | null>(null);
  const handleLayout = (event: LayoutChangeEvent) => {
    const nextScale = event.nativeEvent.layout.width / previewFrame.width;
    if (nextScale > 0) {
      setLayoutScale(nextScale);
    }
  };

  return (
    <View
      className="w-full items-center"
      onLayout={onContainerLayout}
    >
      <View style={{ width: previewWidth }}>
        <QuickPanelPreviewStage
          animatedButtonIdentifierAppearance={animatedButtonIdentifierAppearance}
          buttonIdentifierAppearance={buttonIdentifierAppearance}
          buttonPanelOpacity={buttonPanelOpacity}
          handleLayout={handleLayout}
          identifierPositions={identifierPositions}
          image={image}
          layoutScale={layoutScale}
          preset={preset}
          previewFrame={previewFrame}
          previewRatio={previewRatio}
          previewScale={layoutScale ?? 0}
          previewUri={previewUri}
          previewWidth={previewWidth}
          showAppGradientBackground={showAppGradientBackground}
          buttonIdentifierContentMode={buttonIdentifierContentMode}
          transform={transform}
        />
      </View>
    </View>
  );
}
