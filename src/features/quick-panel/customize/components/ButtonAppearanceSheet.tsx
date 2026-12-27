import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, View } from "react-native";
import {
  getMatchingNeutralPreset,
  type ButtonIdentifierAppearance,
  type ButtonIdentifierPart,
} from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonIdentifierPositions } from "../../model/button-identifier-layout";
import type {
  ImageTransform,
  PickedImage,
  QuickPanelPreset,
} from "../../model/types";
import { useKeyboardVisible } from "../../calibration/advanced/hooks/useKeyboardVisible";
import {
  getCycledButtonIndex,
  getInspectableButtonPanels,
} from "../focused-button-inspector";
import { useButtonAppearanceDraft } from "../hooks/useButtonAppearanceDraft";
import { ButtonAppearanceColorControls } from "./ButtonAppearanceColorControls";
import { ButtonAppearanceHexEditor } from "./ButtonAppearanceHexEditor";
import { ButtonAppearanceModeTabs } from "./ButtonAppearanceModeTabs";
import { ButtonAppearanceOverallPreviewOverlay } from "./ButtonAppearanceOverallPreviewOverlay";
import { ButtonAppearancePartSelector } from "./ButtonAppearancePartSelector";
import { ButtonAppearancePresetCards } from "./ButtonAppearancePresetCards";
import { ButtonAppearancePreviewStage } from "./ButtonAppearancePreviewStage";
import { ButtonAppearanceSheetFrame } from "./ButtonAppearanceSheetFrame";
import { CheckerboardOpacitySlider } from "./CheckerboardOpacitySlider";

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

const partColorLabelKeys: Record<ButtonIdentifierPart, string> = {
  circle: "customize.appearanceCircleColor",
  icon: "customize.appearanceIconColor",
  label: "customize.appearanceLabelColor",
};

const partOpacityLabelKeys: Record<ButtonIdentifierPart, string> = {
  circle: "customize.appearanceCircleOpacity",
  icon: "customize.appearanceIconOpacity",
  label: "customize.appearanceLabelOpacity",
};

export function ButtonAppearanceSheet(props: ButtonAppearanceSheetProps) {
  const { t } = useTranslation();
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [isOverallPreviewOpen, setIsOverallPreviewOpen] = useState(false);
  const [isPickerInteracting, setIsPickerInteracting] = useState(false);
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
      return;
    }
    if (isKeyboardVisible) {
      Keyboard.dismiss();
      return;
    }
    if (draft.isHexEditing) {
      draft.closeHexEditor();
      return;
    }
    props.onCancel();
  };

  const activePart = draft.editedPart;
  const activePartState = draft.draft[activePart];
  const colorLabel = t(partColorLabelKeys[activePart]);
  const opacityLabel =
    draft.activeTab === "quick"
      ? t("customize.appearanceOpacityAllParts")
      : t(partOpacityLabelKeys[draft.selectedPart]);
  const opacityValue =
    draft.activeTab === "quick"
      ? draft.draft.icon.opacity
      : draft.draft[draft.selectedPart].opacity;
  const isHiddenPart =
    draft.activeTab === "parts" && draft.draft[draft.selectedPart].opacity === 0;
  const selectedPreset = getMatchingNeutralPreset(
    draft.draft,
    props.buttonIdentifierContentMode,
  );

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
      confirmDisabled={draft.confirmDisabled || focusedPanel === undefined}
      fullScreenContent={overallPreview}
      hideFullPreview={focusedPanel === undefined}
      isKeyboardVisible={isKeyboardVisible}
      onCancel={props.onCancel}
      onConfirm={() => props.onConfirm(draft.readConfirmedAppearance())}
      onOpenFullPreview={() => setIsOverallPreviewOpen(true)}
      onRequestClose={handleRequestClose}
      onRestoreDefaults={draft.handleRestoreDefaults}
      open={props.open}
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

      {draft.isHexEditing ? (
        <ButtonAppearanceHexEditor
          activeColor={activePartState.color}
          colorLabel={colorLabel}
          error={draft.hexError}
          hexText={draft.hexText}
          onChangeText={draft.handleHexChange}
          onDone={draft.closeHexEditor}
        />
      ) : null}

      <View
        style={draft.isHexEditing ? { display: "none" } : { gap: 14, width: "100%" }}
        accessibilityElementsHidden={draft.isHexEditing}
        importantForAccessibility={draft.isHexEditing ? "no-hide-descendants" : "auto"}
        pointerEvents={draft.isHexEditing ? "none" : "auto"}
      >
        <ButtonAppearanceModeTabs
          activeTab={draft.activeTab}
          onChange={draft.handleTabChange}
        />
        {draft.activeTab === "quick" ? (
          <ButtonAppearancePresetCards
            contentMode={props.buttonIdentifierContentMode}
            onSelect={draft.handleQuickPresetSelect}
            selectedPreset={selectedPreset}
          />
        ) : (
          <ButtonAppearancePartSelector
            appearance={draft.draft}
            contentMode={props.buttonIdentifierContentMode}
            onSelect={draft.handlePartSelect}
            selectedPart={draft.selectedPart}
          />
        )}
        <ButtonAppearanceColorControls
          activeColor={activePartState.color}
          colorLabel={colorLabel}
          editedPart={activePart}
          hidden={draft.isHexEditing}
          initialPickerValue={draft.initialPickerValue}
          isHiddenPart={isHiddenPart}
          onChange={draft.handlePickerChange}
          onComplete={draft.handlePickerComplete}
          onInteractionEnd={() => setIsPickerInteracting(false)}
          onInteractionStart={() => setIsPickerInteracting(true)}
          onOpenHexEditor={draft.openHexEditor}
          pickerRef={draft.pickerRef}
        />
        <CheckerboardOpacitySlider
          label={opacityLabel}
          onCancel={draft.handleOpacityCancel}
          onComplete={draft.handleOpacityCommit}
          onInteractionEnd={() => setIsPickerInteracting(false)}
          onInteractionStart={() => setIsPickerInteracting(true)}
          onLiveChange={draft.handleOpacityLiveChange}
          testID="appearance-opacity-slider"
          value={opacityValue}
        />
      </View>
    </ButtonAppearanceSheetFrame>
  );
}
