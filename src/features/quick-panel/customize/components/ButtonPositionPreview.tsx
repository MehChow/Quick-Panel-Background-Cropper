import { useWindowDimensions, View } from "react-native";
import type { ButtonIdentifierBackgroundTheme } from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonIdentifierPositions } from "../../model/button-identifier-layout";
import type {
  ImageTransform,
  PickedImage,
  QuickPanelPreset,
} from "../../model/types";
import { QuickPanelPreview } from "./QuickPanelPreview";

interface ButtonPositionPreviewProps {
  buttonIdentifierBackgroundTheme: ButtonIdentifierBackgroundTheme;
  buttonIdentifierColor: string;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  buttonIdentifierOpacity: number;
  buttonPanelOpacity: number;
  hasTwoControlGroups: boolean;
  identifierPositions: ButtonIdentifierPositions;
  image: PickedImage;
  preset: QuickPanelPreset;
  previewUri: string;
  transform: ImageTransform;
}

export function ButtonPositionPreview({
  buttonIdentifierBackgroundTheme,
  buttonIdentifierColor,
  buttonIdentifierContentMode,
  buttonIdentifierOpacity,
  buttonPanelOpacity,
  hasTwoControlGroups,
  identifierPositions,
  image,
  preset,
  previewUri,
  transform,
}: ButtonPositionPreviewProps) {
  const { height } = useWindowDimensions();
  const buttonIds = preset.visualOrder.filter(
    (id) => preset.panels[id]?.family === "button",
  );
  const buttonOnlyPreset: QuickPanelPreset = buttonIds.length > 0
    ? {
        ...preset,
        goodLockOrder: buttonIds,
        visualOrder: buttonIds,
      }
    : preset;
  const maxHeight = height < 720
    ? (hasTwoControlGroups ? 136 : 160)
    : (hasTwoControlGroups ? 196 : 222);

  return (
    <View
      style={{ alignItems: "center", paddingVertical: 4, width: "100%" }}
      testID="button-position-preview"
    >
      <QuickPanelPreview
        buttonIdentifierBackgroundTheme={buttonIdentifierBackgroundTheme}
        buttonIdentifierColor={buttonIdentifierColor}
        buttonIdentifierContentMode={buttonIdentifierContentMode}
        buttonIdentifierOpacity={buttonIdentifierOpacity}
        buttonPanelOpacity={buttonPanelOpacity}
        identifierPositions={identifierPositions}
        image={image}
        interactive={false}
        maxHeight={maxHeight}
        onAdjustingChange={() => undefined}
        onTransformChange={() => undefined}
        preset={buttonOnlyPreset}
        previewUri={previewUri}
        transform={transform}
      />
    </View>
  );
}
