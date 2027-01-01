import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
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

const DOCK_HEIGHT = 70;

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
  const { colors } = useAppTheme();
  const { height, width } = useWindowDimensions();
  const compact = width < 360;
  const isShort = height < 720;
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
  const appearanceSwatches = (
    <View
      testID="button-identifier-appearance-swatches"
      style={{ alignItems: "center", flexDirection: "row", gap: 5 }}
    >
      {visibleParts.map((part) => (
        <ButtonAppearanceSwatch
          key={part}
          color={buttonIdentifierAppearance[part].color}
          opacity={buttonIdentifierAppearance[part].opacity}
          size={19}
          testID={`appearance-swatch-${part}`}
        />
      ))}
    </View>
  );

  return (
    <View
      testID="identifiers-tab-content"
      style={{
        flex: 1,
        gap: 10,
        paddingTop: isShort ? 8 : 12,
      }}
    >
      <IdentifierContentSelector
        mode={buttonIdentifierContentMode}
        onChange={onButtonIdentifierContentModeChange}
      />
      {buttonIdentifierContentMode === "none" ? (
        <View style={{ height: DOCK_HEIGHT, justifyContent: "center" }}>
          <AppText
            align="center"
            tone="secondary"
            variant="body"
            testID="identifier-none-note"
            style={{ fontWeight: "500" }}
          >
            {t("customize.buttonsPhotoOnlyNote")}
          </AppText>
        </View>
      ) : hasAdjustablePosition ? (
        <View
          testID="identifier-config-dock"
          style={{
            alignItems: "center",
            backgroundColor: colors.surfaceElevated,
            borderColor: colors.border,
            borderRadius: 18,
            borderWidth: 1,
            flexDirection: "row",
            height: DOCK_HEIGHT,
            overflow: "hidden",
          }}
        >
          <IdentifierConfigTile
            accessibilityLabel={`${t("customize.positionRowTitle")}, ${positionSummary}`}
            icon="move"
            onPress={() => onOpenButtonIdentifierPosition?.()}
            testID="button-identifier-position-trigger"
            title={t("customize.positionRowTitle")}
            valueContent={(
              <AppText
                adjustsFontSizeToFit
                minimumFontScale={0.82}
                numberOfLines={1}
                tone="ink"
                variant="bodyStrong"
                style={[
                  {
                    fontSize: compact ? 14 : 15,
                    lineHeight: 20,
                  },
                  getInlineIconLabelStyle(positionSummary),
                ]}
              >
                {positionSummary}
              </AppText>
            )}
          />
          <View
            testID="identifier-config-dock-divider"
            style={{
              backgroundColor: colors.border,
              height: 40,
              width: 1,
            }}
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
        <View style={{ gap: 6, height: DOCK_HEIGHT }}>
          <IdentifierConfigRow
            accessibilityLabel={`${t("customize.appearanceRowTitle")}, ${buttonIdentifierAppearance.icon.color}`}
            icon="palette"
            onPress={onOpenButtonIdentifierAppearance}
            testID="button-identifier-color-trigger"
            title={t("customize.appearanceRowTitle")}
            trailingContent={appearanceSwatches}
          />
          <AppText
            adjustsFontSizeToFit
            align="center"
            minimumFontScale={0.85}
            numberOfLines={1}
            tone="secondary"
            variant="caption"
            testID="identifier-fixed-placement-note"
            style={{
              fontSize: 12,
              fontWeight: "500",
              lineHeight: 16,
              paddingHorizontal: 4,
            }}
          >
            {t(fixedNoteKey)}
          </AppText>
        </View>
      )}
    </View>
  );
}
