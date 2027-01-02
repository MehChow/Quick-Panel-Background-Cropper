import { useAppTheme } from "@/theme";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import type { ButtonIdentifierAppearance } from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonIdentifierPositions } from "../../model/button-identifier-layout";
import type {
  ImageTransform,
  PickedImage,
  QuickPanelPreset,
} from "../../model/types";
import type { InspectableButtonPanel } from "../focused-button-inspector";
import type { AnimatedButtonIdentifierAppearance } from "./button-identifier-animated-appearance";
import { QuickPanelPreviewStage } from "./QuickPanelPreviewStage";

interface FocusedButtonAppearancePreviewProps {
  animatedAppearance?: AnimatedButtonIdentifierAppearance;
  appearance: ButtonIdentifierAppearance;
  buttonPanelOpacity: number;
  hasCycleArrows?: boolean;
  identifierPositions: ButtonIdentifierPositions;
  image: PickedImage;
  panel: InspectableButtonPanel;
  preset: QuickPanelPreset;
  previewUri: string;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  transform: ImageTransform;
}

export const APPEARANCE_PREVIEW_STAGE_HEIGHT = 96;

export function FocusedButtonAppearancePreview(
  props: FocusedButtonAppearancePreviewProps,
) {
  const { t } = useTranslation();
  const { spacing } = useAppTheme();
  const { width: windowWidth } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState<number | null>(null);
  const estimatedWidth = Math.max(
    1,
    Math.min(520, windowWidth) - spacing.page * 2 - (props.hasCycleArrows ? 96 : 0),
  );
  const containerWidth = measuredWidth ?? estimatedWidth;
  const displayScale = containerWidth > 0
    ? Math.min(
      containerWidth / props.panel.rect.width,
      APPEARANCE_PREVIEW_STAGE_HEIGHT / props.panel.rect.height,
    )
    : 0;
  const previewWidth = props.panel.rect.width * displayScale;
  const previewRatio = props.panel.rect.width / props.panel.rect.height;
  const focusedPreset: QuickPanelPreset = {
    ...props.preset,
    panels: { [props.panel.id]: props.panel },
    visualOrder: [props.panel.id],
    goodLockOrder: [props.panel.id],
  };

  return (
    <View
      accessible
      accessibilityLabel={t("customize.buttonAppearancePreview", {
        label: props.panel.label,
      })}
      onLayout={(event) => {
        const nextWidth = event.nativeEvent.layout.width;
        if (nextWidth > 0) {
          setMeasuredWidth((current) =>
            current !== null && Math.abs(current - nextWidth) < 0.5
              ? current
              : nextWidth,
          );
        }
      }}
      style={{
        alignItems: "center",
        flex: 1,
        height: APPEARANCE_PREVIEW_STAGE_HEIGHT,
        justifyContent: "center",
        overflow: "hidden",
      }}
      testID="focused-button-appearance-preview"
    >
      {displayScale > 0 ? (
        <QuickPanelPreviewStage
          animatedButtonIdentifierAppearance={props.animatedAppearance}
          buttonIdentifierAppearance={props.appearance}
          buttonPanelOpacity={props.buttonPanelOpacity}
          handleLayout={() => undefined}
          identifierPositions={props.identifierPositions}
          image={props.image}
          layoutScale={displayScale}
          preset={focusedPreset}
          previewFrame={props.panel.rect}
          previewRatio={previewRatio}
          previewScale={displayScale}
          previewUri={props.previewUri}
          previewWidth={previewWidth}
          showAppGradientBackground
          buttonIdentifierContentMode={props.buttonIdentifierContentMode}
          transform={props.transform}
        />
      ) : null}
    </View>
  );
}
