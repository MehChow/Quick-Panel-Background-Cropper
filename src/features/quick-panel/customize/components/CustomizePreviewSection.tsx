import { useState } from "react";
import { View } from "react-native";
import type {
  ImageTransform,
  PickedImage,
  QuickPanelPreset,
} from "../../model/types";
import type { ButtonCustomizeControlState } from "../hooks/useButtonCustomizeControls";
import { ButtonCustomizeControls } from "./ButtonCustomizeControls";
import { ButtonLabelAppearanceDialog } from "./ButtonLabelAppearanceDialog";
import { ButtonPositionSheet } from "./ButtonPositionSheet";
import { QuickPanelPreview } from "./QuickPanelPreview";

interface CustomizePreviewSectionProps {
  identifiers?: boolean;
  onTabChange?: (value: boolean) => void;
  buttonControls: ButtonCustomizeControlState;
  image: PickedImage;
  onAdjustingChange: (value: boolean) => void;
  onTransformChange: (value: ImageTransform) => void;
  preset: QuickPanelPreset;
  previewUri: string;
  transform: ImageTransform;
}

export function CustomizePreviewSection({
  identifiers, onTabChange, buttonControls,
  image,
  onAdjustingChange,
  onTransformChange,
  preset,
  previewUri,
  transform,
}: CustomizePreviewSectionProps) {
  const [previewSlotHeight, setPreviewSlotHeight] = useState(0);
  const [isAppearanceDialogOpen, setAppearanceDialogOpen] = useState(false);
  const [isPositionSheetOpen, setPositionSheetOpen] = useState(false);
  const hasButtonPanels = preset.visualOrder.some(
    (id) => preset.panels[id]?.family === "button",
  );
  const canAdjustPosition = buttonControls.buttonIdentifierContentMode !== "none"
    && (buttonControls.hasHorizontalButtons || buttonControls.hasVerticalButtons);
  const controlProps = {
    identifiers,
    onTabChange,
    buttonIdentifierArrangement: buttonControls.buttonIdentifierArrangement,
    buttonIdentifierBackgroundTheme: buttonControls.buttonIdentifierBackgroundTheme,
    buttonIdentifierColor: buttonControls.buttonIdentifierColor,
    buttonIdentifierContentMode: buttonControls.buttonIdentifierContentMode,
    buttonPanelOpacity: buttonControls.buttonPanelOpacity,
    hasCornerButtons: buttonControls.hasCornerButtons,
    hasHorizontalButtons: buttonControls.hasHorizontalButtons,
    hasSingleButtons: buttonControls.hasSingleButtons,
    hasVerticalButtons: buttonControls.hasVerticalButtons,
    onButtonIdentifierContentModeChange:
      buttonControls.setButtonIdentifierContentMode,
    onButtonPanelOpacityChange: buttonControls.setButtonPanelOpacity,
    onButtonPanelOpacityCommit: buttonControls.commitButtonPanelOpacity,
    onOpenButtonIdentifierAppearance: () => setAppearanceDialogOpen(true),
    onOpenButtonIdentifierPosition: () => setPositionSheetOpen(true),
  };

  return (
    <View
      className={
        hasButtonPanels ? "flex-1 items-center gap-4" : "flex-1 items-center"
      }
    >
      <View
        className="w-full flex-1 items-center justify-center"
        style={{ paddingTop: 16, paddingBottom: hasButtonPanels ? 0 : 16 }}
        onLayout={(event) => setPreviewSlotHeight(event.nativeEvent.layout.height)}
      >
        {isAppearanceDialogOpen ? null : (
          <QuickPanelPreview
            buttonIdentifierBackgroundTheme={buttonControls.buttonIdentifierBackgroundTheme}
            buttonIdentifierColor={buttonControls.buttonIdentifierColor}
            buttonIdentifierOpacity={buttonControls.buttonIdentifierOpacity / 100}
            buttonPanelOpacity={buttonControls.buttonPanelOpacity / 100}
            identifierPositions={buttonControls.identifierPositions}
            image={image}
            onAdjustingChange={onAdjustingChange}
            onTransformChange={onTransformChange}
            preset={preset}
            previewUri={previewUri}
            maxHeight={previewSlotHeight ? Math.max(1, previewSlotHeight - (hasButtonPanels ? 16 : 32)) : undefined}
            buttonIdentifierContentMode={buttonControls.buttonIdentifierContentMode}
            transform={transform}
          />
        )}
      </View>
      {hasButtonPanels ? <ButtonCustomizeControls {...controlProps} /> : null}
      {hasButtonPanels && canAdjustPosition && isPositionSheetOpen ? (
        <ButtonPositionSheet
          buttonIdentifierArrangement={buttonControls.buttonIdentifierArrangement}
          buttonIdentifierBackgroundTheme={buttonControls.buttonIdentifierBackgroundTheme}
          buttonIdentifierColor={buttonControls.buttonIdentifierColor}
          buttonIdentifierContentMode={buttonControls.buttonIdentifierContentMode}
          buttonIdentifierOpacity={buttonControls.buttonIdentifierOpacity / 100}
          buttonPanelOpacity={buttonControls.buttonPanelOpacity / 100}
          hasHorizontalButtons={buttonControls.hasHorizontalButtons}
          hasVerticalButtons={buttonControls.hasVerticalButtons}
          horizontalIdentifierPadding={buttonControls.horizontalIdentifierPadding}
          horizontalIdentifierPosition={buttonControls.horizontalIdentifierPosition}
          image={image}
          onCancel={() => setPositionSheetOpen(false)}
          onConfirm={(placement) => {
            buttonControls.setButtonIdentifierPlacement(placement);
            setPositionSheetOpen(false);
          }}
          open
          preset={preset}
          previewUri={previewUri}
          transform={transform}
          verticalIdentifierPosition={buttonControls.verticalIdentifierPosition}
        />
      ) : null}
      {hasButtonPanels && isAppearanceDialogOpen ? (
        <ButtonLabelAppearanceDialog
          backgroundTheme={buttonControls.buttonIdentifierBackgroundTheme}
          color={buttonControls.buttonIdentifierColor}
          identifierPositions={buttonControls.identifierPositions}
          image={image}
          imageOpacity={buttonControls.buttonPanelOpacity / 100}
          onCancel={() => setAppearanceDialogOpen(false)}
          onConfirm={(appearance) => {
            buttonControls.setButtonIdentifierAppearance(appearance);
            setAppearanceDialogOpen(false);
          }}
          opacity={buttonControls.buttonIdentifierOpacity}
          open
          preset={preset}
          previewUri={previewUri}
          buttonIdentifierContentMode={buttonControls.buttonIdentifierContentMode}
          transform={transform}
        />
      ) : null}
    </View>
  );
}
