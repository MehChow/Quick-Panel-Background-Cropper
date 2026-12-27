import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";
import {
  getButtonIdentifierBackgroundColor,
  type ButtonIdentifierBackgroundTheme,
} from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonIdentifierArrangement } from "../../model/button-identifier-layout";
import { IdentifierConfigRow } from "./IdentifierConfigRow";
import { IdentifierContentSelector } from "./IdentifierContentSelector";

interface IdentifiersTabContentProps {
  buttonIdentifierArrangement?: ButtonIdentifierArrangement;
  buttonIdentifierBackgroundTheme: ButtonIdentifierBackgroundTheme;
  buttonIdentifierColor: string;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  hasCornerButtons?: boolean;
  hasHorizontalButtons: boolean;
  hasVerticalButtons: boolean;
  onButtonIdentifierContentModeChange: (value: ButtonIdentifierContentMode) => void;
  onOpenButtonIdentifierAppearance: () => void;
  onOpenButtonIdentifierPosition?: () => void;
}

export function IdentifiersTabContent({
  buttonIdentifierArrangement = "together",
  buttonIdentifierBackgroundTheme,
  buttonIdentifierColor,
  buttonIdentifierContentMode,
  hasCornerButtons = false,
  hasHorizontalButtons,
  hasVerticalButtons,
  onButtonIdentifierContentModeChange,
  onOpenButtonIdentifierAppearance,
  onOpenButtonIdentifierPosition,
}: IdentifiersTabContentProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const hasAdjustablePosition = hasHorizontalButtons || hasVerticalButtons;
  const neutralColor = getButtonIdentifierBackgroundColor(buttonIdentifierBackgroundTheme);
  const showsArrangement = hasHorizontalButtons && buttonIdentifierContentMode === "both";
  const positionSummary = t(
    showsArrangement
      ? buttonIdentifierArrangement === "apart"
        ? "customize.positionSummaryApart"
        : "customize.positionSummaryTogether"
      : hasHorizontalButtons && hasVerticalButtons
        ? "customize.positionSummaryBothAxes"
        : hasHorizontalButtons
          ? "customize.positionSummaryHorizontal"
          : "customize.positionSummaryVertical",
  );
  const fixedNoteKey = hasCornerButtons
    ? "customize.fixedCornerPlacementNote"
    : "customize.fixedSingleCellPlacementNote";
  const swatches = buttonIdentifierContentMode === "both"
    ? [
        { color: neutralColor, key: "circle" },
        { color: buttonIdentifierColor, key: "icon" },
        { color: neutralColor, key: "label" },
      ]
    : [
        { color: neutralColor, key: "circle" },
        { color: buttonIdentifierColor, key: "icon" },
      ];

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, paddingTop: 12 }}
      overScrollMode="never"
      showsVerticalScrollIndicator={false}
      style={{ flex: 1 }}
    >
      <IdentifierContentSelector mode={buttonIdentifierContentMode} onChange={onButtonIdentifierContentModeChange} />
      {buttonIdentifierContentMode === "none" ? (
        <View style={{ flex: 1, justifyContent: "center", minHeight: 64, paddingTop: 10 }}>
          <AppText align="center" tone="secondary" variant="body" testID="identifier-none-note" style={{ fontWeight: "500" }}>
            {t("customize.buttonsPhotoOnlyNote")}
          </AppText>
        </View>
      ) : (
        <View style={{ gap: 10, paddingTop: 10 }}>
          {hasAdjustablePosition ? (
            <IdentifierConfigRow
              accessibilityLabel={`${t("customize.positionRowTitle")}, ${positionSummary}`}
              icon="move"
              onPress={() => onOpenButtonIdentifierPosition?.()}
              testID="button-identifier-position-trigger"
              title={t("customize.positionRowTitle")}
              trailingContent={(
                <AppText
                  numberOfLines={1}
                  tone="secondary"
                  variant="body"
                  style={{ fontSize: 14, fontWeight: "500", lineHeight: 20 }}
                >
                  {positionSummary}
                </AppText>
              )}
            />
          ) : (
            <View style={{ justifyContent: "center", minHeight: 48, paddingHorizontal: 4 }}>
              <AppText
                align="center"
                tone="secondary"
                variant="body"
                testID="identifier-fixed-placement-note"
                style={{ fontSize: 14, fontWeight: "500", lineHeight: 20 }}
              >
                {t(fixedNoteKey)}
              </AppText>
            </View>
          )}
          <IdentifierConfigRow
            accessibilityLabel={t("customize.chooseButtonIdentifierColor", {
              color: buttonIdentifierColor,
            })}
            icon="palette"
            onPress={onOpenButtonIdentifierAppearance}
            testID="button-identifier-color-trigger"
            title={t("customize.appearanceRowTitle")}
            trailingContent={(
              <View
                testID="button-identifier-appearance-swatches"
                style={{ alignItems: "center", flexDirection: "row", gap: 4 }}
              >
                {swatches.map((swatch) => (
                  <View
                    key={swatch.key}
                    testID={`appearance-swatch-${swatch.key}`}
                    style={{
                      backgroundColor: swatch.color,
                      borderColor: colors.borderStrong,
                      borderRadius: 10,
                      borderWidth: 1,
                      height: 20,
                      width: 20,
                    }}
                  />
                ))}
              </View>
            )}
          />
        </View>
      )}
    </ScrollView>
  );
}
