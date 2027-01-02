import { AppText, InlineNotice, SearchInput, type SearchInputRef, useKeyboardVisible } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, ScrollView, View } from "react-native";
import { getButtonDisplayLabel, searchButtonLabels } from "../../../model/button-labels";
import type { ButtonCalibrationItem, PanelRect, PickedImage } from "../../../model/types";
import {
  createButtonItems,
  findDuplicateSelectedButton,
  findExactBuiltInButton,
} from "../button-selection";
import { ButtonCatalogList } from "./ButtonCatalogList";
import { CalibrationAreaPreview } from "./CalibrationAreaPreview";
import { CustomButtonAddRow } from "./CustomButtonAddRow";
import { CustomButtonIconDialog } from "./CustomButtonIconDialog";
import { SelectedButtonChips } from "./SelectedButtonChips";

interface Props {
  buttons: ButtonCalibrationItem[];
  outerRect: PanelRect;
  screenshot: PickedImage;
  showEmptySelectionError?: boolean;
  onButtonsChange: (buttons: ButtonCalibrationItem[]) => void;
}

export function ButtonPanelSelection({
  buttons,
  outerRect,
  screenshot,
  showEmptySelectionError = false,
  onButtonsChange,
}: Props) {
  const { t } = useTranslation();
  const { spacing } = useAppTheme();
  const searchInputRef = useRef<SearchInputRef>(null);
  const [query, setQuery] = useState("");
  const [pendingCustomLabel, setPendingCustomLabel] = useState<string | null>(null);
  const [hasHadSelection, setHasHadSelection] = useState(() => buttons.length > 0);
  const keyboardVisible = useKeyboardVisible();
  if (buttons.length > 0 && !hasHadSelection) {
    setHasHadSelection(true);
  }
  const selectedLabels = buttons.map((button) => button.label);
  const translateLabel = (key: string) => t(key);
  const trimmedQuery = query.trim();
  const labels = searchButtonLabels(query, translateLabel);
  const duplicateButton = findDuplicateSelectedButton(buttons, query, translateLabel);
  const canAddCustomLabel = Boolean(trimmedQuery) && !duplicateButton && !findExactBuiltInButton(query, translateLabel);
  const duplicateDisplayLabel = duplicateButton ? getButtonDisplayLabel(duplicateButton.label, translateLabel) : null;
  const showEmptyError =
    buttons.length === 0 && !trimmedQuery && (hasHadSelection || showEmptySelectionError);
  const showEmptyHint = buttons.length === 0 && !trimmedQuery && !showEmptyError;
  const contentGap = keyboardVisible ? 12 : duplicateButton ? 14 : spacing.md;

  const dismissSearchKeyboard = () => {
    searchInputRef.current?.blur();
    Keyboard.dismiss();
  };

  const setChoices = (nextButtons: Pick<ButtonCalibrationItem, "customIconId" | "label">[]) => {
    if (nextButtons.length > 0 && !hasHadSelection) {
      setHasHadSelection(true);
    }
    onButtonsChange(createButtonItems(nextButtons, outerRect));
  };

  const toggleLabel = (label: string) => {
    setChoices(
      selectedLabels.includes(label)
        ? buttons.filter((item) => item.label !== label)
        : [...buttons, { label, customIconId: null }],
    );
    setQuery("");
  };

  const openCustomIconDialog = () => {
    dismissSearchKeyboard();
    setPendingCustomLabel(trimmedQuery);
  };

  const closeCustomIconDialog = () => {
    dismissSearchKeyboard();
    setPendingCustomLabel(null);
  };

  const selectCustomIcon = (customIconId: ButtonCalibrationItem["customIconId"]) => {
    if (!pendingCustomLabel || !customIconId) return;
    dismissSearchKeyboard();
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
          selectedCountLabel={t("advancedCalibration.selectedButtons", {
            count: buttons.length,
          })}
          translateLabel={translateLabel}
        />
      ) : showEmptyError ? (
        <InlineNotice message={t("errors.selectAdvancedButton")} testID="button-empty-error" tone="error" />
      ) : showEmptyHint ? (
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
        <CustomButtonAddRow
          label={t("advancedCalibration.addCustomButtonLabel", { label: trimmedQuery })}
          onPress={openCustomIconDialog}
        />
      ) : null}
      {duplicateDisplayLabel ? (
        <AppText style={{ fontWeight: "400" }} testID="button-duplicate-hint" tone="muted" variant="caption">
          {t("advancedCalibration.duplicateButtonHint")}
        </AppText>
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
                ref={searchInputRef}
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
        onClose={closeCustomIconDialog}
        onSelect={selectCustomIcon}
        open={pendingCustomLabel !== null}
      />
    </View>
  );
}
