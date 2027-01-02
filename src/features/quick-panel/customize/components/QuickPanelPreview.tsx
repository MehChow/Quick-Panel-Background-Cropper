import { View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { useQuickPanelPreviewGestures } from "../hooks/useQuickPanelPreviewGestures";
import { QuickPanelPreviewStage } from "./QuickPanelPreviewStage";
import { StaticQuickPanelPreview } from "./StaticQuickPanelPreview";
import { type QuickPanelPreviewProps, useQuickPanelPreviewLayout } from "./useQuickPanelPreviewLayout";

export function QuickPanelPreview({
  interactive = true,
  ...props
}: QuickPanelPreviewProps) {
  return interactive
    ? <InteractiveQuickPanelPreview {...props} />
    : <StaticQuickPanelPreview {...props} />;
}

function InteractiveQuickPanelPreview({
  animatedButtonIdentifierAppearance,
  buttonIdentifierAppearance,
  buttonPanelOpacity,
  identifierPositions,
  image,
  previewUri,
  onAdjustingChange,
  transform,
  onTransformChange,
  preset,
  showAppGradientBackground = false,
  buttonIdentifierContentMode,
  maxHeight,
}: Omit<QuickPanelPreviewProps, "interactive">) {
  const { onContainerLayout, previewFrame, previewRatio, previewWidth } =
    useQuickPanelPreviewLayout(preset, maxHeight);
  const {
    gesture,
    handleLayout,
    layoutScale,
    sharedTransform,
  } = useQuickPanelPreviewGestures({
    image,
    preset,
    previewFrame,
    transform,
    onAdjustingChange,
    onTransformChange,
  });

  const stage = (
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
      transform={sharedTransform}
    />
  );
  return (
    <View
      className="w-full items-center"
      onLayout={onContainerLayout}
    >
      <View style={{ width: previewWidth }}>
        <GestureDetector gesture={gesture}>{stage}</GestureDetector>
      </View>
    </View>
  );
}
