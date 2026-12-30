import { useState } from "react";
import { View } from "react-native";
import type {
  ImageTransform,
  PickedImage,
  QuickPanelPreset,
} from "../../model/types";
import type { ButtonCustomizeControlState } from "../hooks/useButtonCustomizeControls";
import { ButtonAppearanceSheet } from "./ButtonAppearanceSheet";
import { ButtonCustomizeControls } from "./ButtonCustomizeControls";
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
  identifiers,
  onTabChange,
  buttonControls,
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
    && (buttonControls.layout.hasHorizontalButtons || buttonControls.layout.hasVerticalButtons);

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
            buttonIdentifierAppearance={buttonControls.buttonIdentifierAppearance}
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
      {hasButtonPanels ? (
        <ButtonCustomizeControls
          buttonControls={buttonControls}
          identifiers={identifiers}
          onOpenButtonIdentifierAppearance={() => setAppearanceDialogOpen(true)}
          onOpenButtonIdentifierPosition={() => setPositionSheetOpen(true)}
          onTabChange={onTabChange}
        />
      ) : null}
      {hasButtonPanels && canAdjustPosition && isPositionSheetOpen ? (
        <ButtonPositionSheet
          buttonIdentifierAppearance={buttonControls.buttonIdentifierAppearance}
          buttonIdentifierContentMode={buttonControls.buttonIdentifierContentMode}
          buttonPanelOpacity={buttonControls.buttonPanelOpacity / 100}
          image={image}
          layout={buttonControls.layout}
          onCancel={() => setPositionSheetOpen(false)}
          onConfirm={(placement) => {
            buttonControls.setButtonIdentifierPlacement(placement);
            setPositionSheetOpen(false);
          }}
          open
          placement={buttonControls.placement}
          preset={preset}
          previewUri={previewUri}
          transform={transform}
        />
      ) : null}
      {hasButtonPanels && isAppearanceDialogOpen ? (
        <ButtonAppearanceSheet
          appearance={buttonControls.buttonIdentifierAppearance}
          buttonIdentifierContentMode={buttonControls.buttonIdentifierContentMode}
          identifierPositions={buttonControls.identifierPositions}
          image={image}
          imageOpacity={buttonControls.buttonPanelOpacity / 100}
          onCancel={() => setAppearanceDialogOpen(false)}
          onConfirm={(appearance) => {
            buttonControls.setButtonIdentifierAppearance(appearance);
            setAppearanceDialogOpen(false);
          }}
          open
          preset={preset}
          previewUri={previewUri}
          transform={transform}
        />
      ) : null}
    </View>
  );
}
