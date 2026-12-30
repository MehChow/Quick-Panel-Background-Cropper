import { AppText } from "@/components/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";
import {
  getVisibleIdentifierParts,
  type ButtonIdentifierAppearance,
} from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonIdentifierArrangement } from "../../model/button-identifier-layout";
import type { ButtonLayoutCapabilities } from "../hooks/useButtonCustomizeControls";
import { ButtonAppearanceSwatch } from "./ButtonAppearanceSwatch";
import { IdentifierConfigRow } from "./IdentifierConfigRow";
import { IdentifierConfigTile } from "./IdentifierConfigTile";
import { IdentifierContentSelector } from "./IdentifierContentSelector";
import { getInlineIconLabelStyle } from "./inline-icon-label-alignment";

interface IdentifiersTabContentProps {
  buttonIdentifierAppearance: ButtonIdentifierAppearance;
  buttonIdentifierArrangement?: ButtonIdentifierArrangement;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  layout: ButtonLayoutCapabilities;
  onButtonIdentifierContentModeChange: (value: ButtonIdentifierContentMode) => void;
  onOpenButtonIdentifierAppearance: () => void;
  onOpenButtonIdentifierPosition?: () => void;
}

export function IdentifiersTabContent({
  buttonIdentifierAppearance,
  buttonIdentifierArrangement = "together",
  buttonIdentifierContentMode,
  layout,
  onButtonIdentifierContentModeChange,
  onOpenButtonIdentifierAppearance,
  onOpenButtonIdentifierPosition,
}: IdentifiersTabContentProps) {
  const { t } = useTranslation();
  const [viewportHeight, setViewportHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const { hasCornerButtons, hasHorizontalButtons, hasVerticalButtons } = layout;
  const hasAdjustablePosition = hasHorizontalButtons || hasVerticalButtons;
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
  const visibleParts = getVisibleIdentifierParts(buttonIdentifierContentMode);
  const canScroll = viewportHeight > 0 && contentHeight > viewportHeight + 1;
  const appearanceSwatches = (
    <View
      testID="button-identifier-appearance-swatches"
      style={{ alignItems: "center", flexDirection: "row", gap: 4 }}
    >
      {visibleParts.map((part) => (
        <ButtonAppearanceSwatch
          key={part}
          color={buttonIdentifierAppearance[part].color}
          opacity={buttonIdentifierAppearance[part].opacity}
          size={20}
          testID={`appearance-swatch-${part}`}
        />
      ))}
    </View>
  );

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, paddingTop: 10 }}
      onContentSizeChange={(_w, h) => setContentHeight(h)}
      onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
      overScrollMode="never"
      scrollEnabled={canScroll}
      showsVerticalScrollIndicator={false}
      style={{ flex: 1 }}
      testID="identifiers-tab-scroll"
    >
      <IdentifierContentSelector mode={buttonIdentifierContentMode} onChange={onButtonIdentifierContentModeChange} />
      {buttonIdentifierContentMode === "none" ? (
        <View style={{ flex: 1, justifyContent: "center", minHeight: 64, paddingTop: 10 }}>
          <AppText align="center" tone="secondary" variant="body" testID="identifier-none-note" style={{ fontWeight: "500" }}>
            {t("customize.buttonsPhotoOnlyNote")}
          </AppText>
        </View>
      ) : hasAdjustablePosition ? (
        <View
          testID="identifier-config-tile-row"
          style={{ flexDirection: "row", gap: 10, paddingTop: 10 }}
        >
          <IdentifierConfigTile
            accessibilityLabel={`${t("customize.positionRowTitle")}, ${positionSummary}`}
            icon="move"
            onPress={() => onOpenButtonIdentifierPosition?.()}
            testID="button-identifier-position-trigger"
            title={t("customize.positionRowTitle")}
            valueContent={(
              <AppText
                numberOfLines={1}
                tone="secondary"
                variant="caption"
                style={[
                  { fontSize: 13, fontWeight: "500", lineHeight: 18 },
                  getInlineIconLabelStyle(positionSummary),
                ]}
              >
                {positionSummary}
              </AppText>
            )}
          />
          <IdentifierConfigTile
            accessibilityLabel={`${t("customize.appearanceRowTitle")}, ${buttonIdentifierAppearance.icon.color}`}
            icon="palette"
            onPress={onOpenButtonIdentifierAppearance}
            testID="button-identifier-color-trigger"
            title={t("customize.appearanceRowTitle")}
            valueContent={appearanceSwatches}
          />
        </View>
      ) : (
        <View style={{ gap: 6, paddingTop: 10 }}>
          <IdentifierConfigRow
            accessibilityLabel={`${t("customize.appearanceRowTitle")}, ${buttonIdentifierAppearance.icon.color}`}
            icon="palette"
            onPress={onOpenButtonIdentifierAppearance}
            testID="button-identifier-color-trigger"
            title={t("customize.appearanceRowTitle")}
            trailingContent={appearanceSwatches}
          />
          <AppText
            align="center"
            tone="secondary"
            variant="caption"
            testID="identifier-fixed-placement-note"
            style={{ fontSize: 13, fontWeight: "500", lineHeight: 18, paddingHorizontal: 4 }}
          >
            {t(fixedNoteKey)}
          </AppText>
        </View>
      )}
    </ScrollView>
  );
}
