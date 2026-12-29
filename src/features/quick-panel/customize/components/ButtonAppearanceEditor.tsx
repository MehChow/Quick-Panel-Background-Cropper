import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { hasMixedVisibleOpacity, type ButtonIdentifierPart } from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonAppearanceDraftState } from "../hooks/useButtonAppearanceDraft";
import { AppearanceInlineAction, MixedOpacityCard } from "./AppearanceOpacityActions";
import { ButtonAppearanceColorControls } from "./ButtonAppearanceColorControls";
import { ButtonAppearanceHexEditor } from "./ButtonAppearanceHexEditor";
import { ButtonAppearanceModeTabs } from "./ButtonAppearanceModeTabs";
import { ButtonAppearancePartSelector } from "./ButtonAppearancePartSelector";
import { ButtonAppearancePresetCards } from "./ButtonAppearancePresetCards";
import { CheckerboardOpacitySlider } from "./CheckerboardOpacitySlider";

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

interface ButtonAppearanceEditorProps {
  contentMode: ButtonIdentifierContentMode;
  draft: ButtonAppearanceDraftState;
  setIsPickerInteracting: (active: boolean) => void;
}

export function ButtonAppearanceEditor({
  contentMode, draft, setIsPickerInteracting,
}: ButtonAppearanceEditorProps) {
  const { t } = useTranslation();
  const activePart = draft.editedPart;
  const activePartState = draft.draft[activePart];
  const colorLabel = t(partColorLabelKeys[activePart]);
  const quick = draft.activeTab === "quick";
  const pending = quick && draft.match === "pending";
  const opacityLabel = pending
    ? t("customize.appearanceSetOpacity")
    : quick
      ? t("customize.appearanceOpacityAllParts")
      : t(partOpacityLabelKeys[activePart]);

  return (
    <>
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
        collapsable={false}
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
            contentMode={contentMode}
            onSelect={draft.handleQuickPresetSelect}
            appearance={draft.draft}
          />
        ) : (
          <ButtonAppearancePartSelector
            appearance={draft.draft}
            contentMode={contentMode}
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
          isHiddenPart={!quick && activePartState.opacity === 0}
          onChange={draft.handlePickerChange}
          onComplete={draft.handlePickerComplete}
          onInteractionEnd={() => setIsPickerInteracting(false)}
          onInteractionStart={() => setIsPickerInteracting(true)}
          onOpenHexEditor={draft.openHexEditor}
          pickerRef={draft.pickerRef}
        />
        {quick && !pending && hasMixedVisibleOpacity(draft.draft, contentMode) ? (
          <MixedOpacityCard
            appearance={draft.draft}
            contentMode={contentMode}
            onMatch={draft.startMatching}
          />
        ) : (
          <CheckerboardOpacitySlider
            action={quick && draft.match ? (
              <AppearanceInlineAction
                back={pending}
                onPress={pending ? draft.cancelMatching : draft.undoMatch}
                testID={pending ? "appearance-match-back" : "appearance-match-undo"}
              />
            ) : undefined}
            pending={pending}
            label={opacityLabel}
            onCancel={draft.handleOpacityCancel}
            onComplete={draft.handleOpacityCommit}
            onInteractionEnd={() => setIsPickerInteracting(false)}
            onInteractionStart={() => setIsPickerInteracting(true)}
            onLiveChange={draft.handleOpacityLiveChange}
            testID="appearance-opacity-slider"
            value={activePartState.opacity}
          />
        )}
      </View>
    </>
  );
}
