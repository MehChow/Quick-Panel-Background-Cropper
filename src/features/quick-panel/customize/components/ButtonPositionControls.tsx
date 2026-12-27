import { PercentageSlider } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type { ButtonIdentifierPlacementSettings } from "../../model/button-customize-settings";
import {
  defaultHorizontalIdentifierPadding,
  defaultHorizontalIdentifierPosition,
  defaultVerticalIdentifierPosition,
} from "../../model/button-identifier-layout";
import { ButtonPositionArrangementSelector } from "./ButtonPositionArrangementSelector";

interface ButtonPositionControlsProps {
  draft: ButtonIdentifierPlacementSettings;
  hasHorizontalButtons: boolean;
  hasVerticalButtons: boolean;
  onChange: (
    updater: (
      current: ButtonIdentifierPlacementSettings,
    ) => ButtonIdentifierPlacementSettings,
  ) => void;
  showsArrangement: boolean;
}

export function ButtonPositionControls({
  draft,
  hasHorizontalButtons,
  hasVerticalButtons,
  onChange,
  showsArrangement,
}: ButtonPositionControlsProps) {
  const { t } = useTranslation();
  const isApart = showsArrangement && draft.buttonIdentifierArrangement === "apart";

  return (
    <View style={{ gap: 16, width: "100%" }}>
      {showsArrangement ? (
        <ButtonPositionArrangementSelector
          onChange={(value) =>
            onChange((current) => ({ ...current, buttonIdentifierArrangement: value }))}
          value={draft.buttonIdentifierArrangement}
        />
      ) : null}
      {hasHorizontalButtons ? (
        isApart ? (
          <PercentageSlider
            label={t("customize.positionSidePadding")}
            onReset={() =>
              onChange((current) => ({
                ...current,
                horizontalIdentifierPadding: defaultHorizontalIdentifierPadding,
              }))}
            onSlidingComplete={(value) =>
              onChange((current) => ({ ...current, horizontalIdentifierPadding: value }))}
            onValueChange={(value) =>
              onChange((current) => ({ ...current, horizontalIdentifierPadding: value }))}
            resetAccessibilityLabel={t("customize.resetSidePadding")}
            resetTestID="reset-side-padding"
            testID="horizontal-identifier-padding-slider"
            value={draft.horizontalIdentifierPadding}
          />
        ) : (
          <PercentageSlider
            label={t("customize.horizontalIdentifierPosition")}
            onReset={() =>
              onChange((current) => ({
                ...current,
                horizontalIdentifierPosition: defaultHorizontalIdentifierPosition,
              }))}
            onSlidingComplete={(value) =>
              onChange((current) => ({ ...current, horizontalIdentifierPosition: value }))}
            onValueChange={(value) =>
              onChange((current) => ({ ...current, horizontalIdentifierPosition: value }))}
            resetAccessibilityLabel={t("customize.resetHorizontalPosition")}
            resetTestID="reset-horizontal-position"
            testID="horizontal-identifier-position-slider"
            value={draft.horizontalIdentifierPosition}
          />
        )
      ) : null}
      {hasVerticalButtons ? (
        <PercentageSlider
          label={t("customize.verticalIdentifierPosition")}
          onReset={() =>
            onChange((current) => ({
              ...current,
              verticalIdentifierPosition: defaultVerticalIdentifierPosition,
            }))}
          onSlidingComplete={(value) =>
            onChange((current) => ({ ...current, verticalIdentifierPosition: value }))}
          onValueChange={(value) =>
            onChange((current) => ({ ...current, verticalIdentifierPosition: value }))}
          resetAccessibilityLabel={t("customize.resetVerticalPosition")}
          resetTestID="reset-vertical-position"
          testID="vertical-identifier-position-slider"
          value={draft.verticalIdentifierPosition}
        />
      ) : null}
    </View>
  );
}
