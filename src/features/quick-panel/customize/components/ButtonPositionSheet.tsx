import { AppBottomSheet, PairedActionFooter } from "@/components/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import type { ButtonIdentifierPlacementSettings } from "../../model/button-customize-settings";
import type { ButtonIdentifierBackgroundTheme } from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type {
  ButtonIdentifierArrangement,
  ButtonIdentifierPositions,
} from "../../model/button-identifier-layout";
import type {
  ImageTransform,
  PickedImage,
  QuickPanelPreset,
} from "../../model/types";
import { ButtonPositionControls } from "./ButtonPositionControls";
import { ButtonPositionPreview } from "./ButtonPositionPreview";

export interface ButtonPositionSheetProps {
  buttonIdentifierArrangement: ButtonIdentifierArrangement;
  buttonIdentifierBackgroundTheme: ButtonIdentifierBackgroundTheme;
  buttonIdentifierColor: string;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  buttonIdentifierOpacity: number;
  buttonPanelOpacity: number;
  hasHorizontalButtons: boolean;
  hasVerticalButtons: boolean;
  horizontalIdentifierPadding: number;
  horizontalIdentifierPosition: number;
  image: PickedImage;
  onCancel: () => void;
  onConfirm: (placement: ButtonIdentifierPlacementSettings) => void;
  open: boolean;
  preset: QuickPanelPreset;
  previewUri: string;
  transform: ImageTransform;
  verticalIdentifierPosition: number;
}

function getPositionScopeKey(
  hasHorizontal: boolean,
  hasVertical: boolean,
  mode: ButtonIdentifierContentMode,
) {
  if (hasHorizontal && hasVertical) {
    return mode === "both"
      ? "customize.positionScopeBothAxesBoth"
      : "customize.positionScopeBothAxesIcon";
  }
  if (hasHorizontal) {
    return mode === "both"
      ? "customize.positionScopeWideBoth"
      : "customize.positionScopeWideIcon";
  }
  return "customize.positionScopeTallOnly";
}

export function ButtonPositionSheet(props: ButtonPositionSheetProps) {
  const { t } = useTranslation();
  const { height } = useWindowDimensions();
  const [draft, setDraft] = useState<ButtonIdentifierPlacementSettings>(() => ({
    buttonIdentifierArrangement: props.buttonIdentifierArrangement,
    horizontalIdentifierPadding: props.horizontalIdentifierPadding,
    horizontalIdentifierPosition: props.horizontalIdentifierPosition,
    verticalIdentifierPosition: props.verticalIdentifierPosition,
  }));

  if (
    !props.open
    || props.buttonIdentifierContentMode === "none"
    || (!props.hasHorizontalButtons && !props.hasVerticalButtons)
  ) {
    return null;
  }

  const showsArrangement =
    props.hasHorizontalButtons && props.buttonIdentifierContentMode === "both";
  const scopeKey = getPositionScopeKey(
    props.hasHorizontalButtons,
    props.hasVerticalButtons,
    props.buttonIdentifierContentMode,
  );
  const draftPositions: ButtonIdentifierPositions = {
    arrangement: draft.buttonIdentifierArrangement,
    horizontal: draft.horizontalIdentifierPosition / 100,
    horizontalPadding: draft.horizontalIdentifierPadding / 100,
    vertical: draft.verticalIdentifierPosition / 100,
  };

  return (
    <AppBottomSheet
      body={t(scopeKey)}
      footer={(
        <PairedActionFooter
          primaryAction={{
            label: t("common.confirm"),
            onPress: () => props.onConfirm(draft),
            testID: "position-sheet-confirm",
          }}
          secondaryAction={{
            label: t("common.cancel"),
            onPress: props.onCancel,
            testID: "position-sheet-cancel",
          }}
          size="large"
        />
      )}
      maxContentHeight={Math.max(240, Math.round(height * 0.68))}
      onDismiss={props.onCancel}
      testID="button-position-sheet"
      title={t("customize.positionRowTitle")}
      visible={props.open}
    >
      <View style={{ gap: 16, width: "100%" }}>
        <ButtonPositionPreview
          buttonIdentifierBackgroundTheme={props.buttonIdentifierBackgroundTheme}
          buttonIdentifierColor={props.buttonIdentifierColor}
          buttonIdentifierContentMode={props.buttonIdentifierContentMode}
          buttonIdentifierOpacity={props.buttonIdentifierOpacity}
          buttonPanelOpacity={props.buttonPanelOpacity}
          hasTwoControlGroups={showsArrangement && props.hasVerticalButtons}
          identifierPositions={draftPositions}
          image={props.image}
          preset={props.preset}
          previewUri={props.previewUri}
          transform={props.transform}
        />
        <ButtonPositionControls
          draft={draft}
          hasHorizontalButtons={props.hasHorizontalButtons}
          hasVerticalButtons={props.hasVerticalButtons}
          onChange={setDraft}
          showsArrangement={showsArrangement}
        />
      </View>
    </AppBottomSheet>
  );
}
