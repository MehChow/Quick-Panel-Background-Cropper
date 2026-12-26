import { AppText, InlineNotice, SearchInput } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";
import { getButtonDisplayLabel, searchButtonLabels } from "../../../model/button-labels";
import type { ButtonCalibrationItem, PanelRect, PickedImage } from "../../../model/types";
import {
  createButtonItems,
  findDuplicateSelectedButton,
  findExactBuiltInButton,
} from "../button-selection";
import { useKeyboardVisible } from "../hooks/useKeyboardVisible";
import { ButtonCatalogList } from "./ButtonCatalogList";
import { CalibrationAreaPreview } from "./CalibrationAreaPreview";
import { CustomButtonAddRow } from "./CustomButtonAddRow";
import { CustomButtonIconDialog } from "./CustomButtonIconDialog";
import { SelectedButtonChips } from "./SelectedButtonChips";

interface Props {
  buttons: ButtonCalibrationItem[];
  outerRect: PanelRect;
  screenshot: PickedImage;
  onButtonsChange: (buttons: ButtonCalibrationItem[]) => void;
}

export function ButtonPanelSelection({
  buttons,
  outerRect,
  screenshot,
  onButtonsChange,
}: Props) {
  const { t } = useTranslation();
  const { spacing } = useAppTheme();
  const [query, setQuery] = useState("");
  const [pendingCustomLabel, setPendingCustomLabel] = useState<string | null>(null);
  const keyboardVisible = useKeyboardVisible();
  const selectedLabels = buttons.map((button) => button.label);
  const translateLabel = (key: string) => t(key);
  const trimmedQuery = query.trim();
  const labels = searchButtonLabels(query, translateLabel);
  const duplicateButton = findDuplicateSelectedButton(buttons, query, translateLabel);
  const canAddCustomLabel = Boolean(trimmedQuery) && !duplicateButton && !findExactBuiltInButton(query, translateLabel);
  const duplicateDisplayLabel = duplicateButton ? getButtonDisplayLabel(duplicateButton.label, translateLabel) : null;
  const contentGap = keyboardVisible ? 12 : buttons.length === 0 || duplicateButton ? 14 : spacing.md;

  const setChoices = (nextButtons: Pick<ButtonCalibrationItem, "customIconId" | "label">[]) =>
    onButtonsChange(createButtonItems(nextButtons, outerRect));

  const toggleLabel = (label: string) => {
    setChoices(
      selectedLabels.includes(label)
        ? buttons.filter((item) => item.label !== label)
        : [...buttons, { label, customIconId: null }],
    );
    setQuery("");
  };

  const selectCustomIcon = (customIconId: ButtonCalibrationItem["customIconId"]) => {
    if (!pendingCustomLabel || !customIconId) return;
    setChoices([...buttons, { label: pendingCustomLabel, customIconId }]);
    setPendingCustomLabel(null);
    setQuery("");
  };

  const selectionBody = (
    <>
      {duplicateDisplayLabel ? (
        <InlineNotice
          message={t("advancedCalibration.duplicateButtonNotice", { label: duplicateDisplayLabel })}
          testID="button-duplicate-notice"
          tone="error"
        />
      ) : null}
      {buttons.length > 0 ? (
        <SelectedButtonChips
          buttons={buttons}
          keyboardVisible={keyboardVisible}
          onRemove={toggleLabel}
          removeLabel={t("advancedCalibration.remove")}
          translateLabel={translateLabel}
        />
      ) : !trimmedQuery ? (
        <InlineNotice message={t("advancedCalibration.noButtonsSelected")} testID="button-empty-hint" tone="info" />
      ) : null}
      {labels.length > 0 ? (
        <ButtonCatalogList
          labels={labels}
          onToggleLabel={toggleLabel}
          selectedLabels={selectedLabels}
          translateLabel={translateLabel}
        />
      ) : null}
      {canAddCustomLabel ? (
        <CustomButtonAddRow label={t("advancedCalibration.addCustomButtonLabel", { label: trimmedQuery })} onPress={() => setPendingCustomLabel(trimmedQuery)} />
      ) : null}
      {duplicateDisplayLabel ? (
        <AppText style={{ fontWeight: "400" }} testID="button-duplicate-hint" tone="muted" variant="caption">
          {t("advancedCalibration.duplicateButtonHint")}
        </AppText>
      ) : null}
      {buttons.length === 0 ? (
        <InlineNotice message={t("errors.selectAdvancedButton")} testID="button-empty-error" tone="error" />
      ) : null}
    </>
  );

  return (
    <View style={{ flex: 1, minHeight: 0, overflow: "hidden", width: "100%" }}>
      <CalibrationAreaPreview outerRect={outerRect} screenshot={screenshot}>
        {(previewTrigger) => (
          <View style={{ flex: 1, gap: contentGap, minHeight: 0 }}>
            <View style={{ alignItems: "center", flexDirection: "row", gap: spacing.compact }}>
              <SearchInput
                clearAccessibilityLabel={t("advancedCalibration.clearSearch")}
                onChangeText={setQuery}
                placeholder={t("advancedCalibration.buttonSearchPlaceholder")}
                testID="button-search-input"
                value={query}
              />
              {previewTrigger}
            </View>
            {keyboardVisible ? (
              <ScrollView
                contentContainerStyle={{ gap: 12, paddingBottom: 4 }}
                keyboardShouldPersistTaps="handled"
                nestedScrollEnabled
                showsVerticalScrollIndicator={false}
                style={{ flex: 1, minHeight: 0 }}
              >
                {selectionBody}
              </ScrollView>
            ) : (
              selectionBody
            )}
          </View>
        )}
      </CalibrationAreaPreview>
      <CustomButtonIconDialog
        label={pendingCustomLabel ?? ""}
        onClose={() => setPendingCustomLabel(null)}
        onSelect={selectCustomIcon}
        open={pendingCustomLabel !== null}
      />
    </View>
  );
}
