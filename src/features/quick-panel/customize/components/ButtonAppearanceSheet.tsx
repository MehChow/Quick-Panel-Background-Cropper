import { useKeyboardVisible } from "@/components/ui";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard } from "react-native";
import type { ButtonIdentifierAppearance } from "../../model/button-identifier-color";
import {
  ButtonAppearanceEditor,
  partColorLabelKeys,
} from "./ButtonAppearanceEditor";
import { ButtonAppearanceHexEditor } from "./ButtonAppearanceHexEditor";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonIdentifierPositions } from "../../model/button-identifier-layout";
import type {
  ImageTransform,
  PickedImage,
  QuickPanelPreset,
} from "../../model/types";
import {
  getCycledButtonIndex,
  getInspectableButtonPanels,
} from "../focused-button-inspector";
import { useButtonAppearanceDraft } from "../hooks/useButtonAppearanceDraft";
import { ButtonAppearanceOverallPreviewOverlay } from "./ButtonAppearanceOverallPreviewOverlay";
import { ButtonAppearancePreviewStage } from "./ButtonAppearancePreviewStage";
import { ButtonAppearanceSheetFrame } from "./ButtonAppearanceSheetFrame";

export interface ButtonAppearanceSheetProps {
  appearance: ButtonIdentifierAppearance;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  identifierPositions: ButtonIdentifierPositions;
  image: PickedImage;
  imageOpacity: number;
  onCancel: () => void;
  onConfirm: (appearance: ButtonIdentifierAppearance) => void;
  open: boolean;
  preset: QuickPanelPreset;
  previewUri: string;
  transform: ImageTransform;
}

export function ButtonAppearanceSheet(props: ButtonAppearanceSheetProps) {
  const { t } = useTranslation();
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [isOverallPreviewOpen, setIsOverallPreviewOpen] = useState(false);
  const [isPickerInteracting, setIsPickerInteracting] = useState(false);
  const hexDismissRef = useRef<(() => void) | null>(null);
  const isKeyboardVisible = useKeyboardVisible();
  const draft = useButtonAppearanceDraft(
    props.appearance,
    props.buttonIdentifierContentMode,
  );
  const inspectablePanels = getInspectableButtonPanels(props.preset);
  const resolvedIndex = inspectablePanels.length > 0
    ? focusedIndex % inspectablePanels.length
    : 0;
  const focusedPanel = inspectablePanels[resolvedIndex];

  const cycleFocus = (direction: -1 | 1) => {
    setFocusedIndex((current) =>
      getCycledButtonIndex(current, inspectablePanels.length, direction),
    );
  };

  const handleRequestClose = () => {
    if (isOverallPreviewOpen) {
      setIsOverallPreviewOpen(false);
      return true;
    }
    if (isKeyboardVisible) {
      Keyboard.dismiss();
      return true;
    }
    if (draft.isHexEditing) {
      if (hexDismissRef.current) {
        hexDismissRef.current();
      } else {
        draft.closeHexEditor();
      }
      return true;
    }
    if (draft.match === "pending") {
      draft.cancelMatching();
      return true;
    }
    return false;
  };

  const hexSheet = draft.isHexEditing ? (
    <ButtonAppearanceHexEditor
      colorLabel={t(partColorLabelKeys[draft.editedPart])}
      dismissRef={hexDismissRef}
      error={draft.hexError}
      hexText={draft.hexText}
      isKeyboardVisible={isKeyboardVisible}
      onCancel={draft.closeHexEditor}
      onChangeText={draft.handleHexChange}
      onConfirm={draft.confirmHexEditor}
      previewColor={draft.hexPreviewColor}
    />
  ) : undefined;

  const overallPreview = isOverallPreviewOpen ? (
    <ButtonAppearanceOverallPreviewOverlay
      animatedAppearance={draft.animatedAppearance}
      buttonIdentifierAppearance={draft.draft}
      buttonIdentifierContentMode={props.buttonIdentifierContentMode}
      buttonPanelOpacity={props.imageOpacity}
      identifierPositions={props.identifierPositions}
      image={props.image}
      onDismiss={() => setIsOverallPreviewOpen(false)}
      preset={props.preset}
      previewUri={props.previewUri}
      transform={props.transform}
    />
  ) : undefined;

  return (
    <ButtonAppearanceSheetFrame
      confirmDisabled={focusedPanel === undefined}
      fullScreenContent={overallPreview}
      hideFullPreview={focusedPanel === undefined}
      onCancel={props.onCancel}
      onConfirm={() => props.onConfirm(draft.readConfirmedAppearance())}
      onOpenFullPreview={() => setIsOverallPreviewOpen(true)}
      onRequestClose={handleRequestClose}
      onRestoreDefaults={draft.handleRestoreDefaults}
      onUndoDefaults={draft.undoDefaults}
      open={props.open}
      overlayContent={hexSheet}
      scrollEnabled={!isPickerInteracting}
    >
      <ButtonAppearancePreviewStage
        animatedAppearance={draft.animatedAppearance}
        appearance={draft.draft}
        buttonIdentifierContentMode={props.buttonIdentifierContentMode}
        buttonPanelOpacity={props.imageOpacity}
        focusedIndex={resolvedIndex}
        hidden={isOverallPreviewOpen}
        identifierPositions={props.identifierPositions}
        image={props.image}
        onNext={() => cycleFocus(1)}
        onPrevious={() => cycleFocus(-1)}
        panel={focusedPanel}
        preset={props.preset}
        previewUri={props.previewUri}
        total={inspectablePanels.length}
        transform={props.transform}
      />

      <ButtonAppearanceEditor
        contentMode={props.buttonIdentifierContentMode}
        draft={draft}
        setIsPickerInteracting={setIsPickerInteracting}
      />
    </ButtonAppearanceSheetFrame>
  );
}
