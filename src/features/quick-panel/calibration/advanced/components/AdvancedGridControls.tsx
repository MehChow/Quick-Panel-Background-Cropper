import { AppText, CompactStepper } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

interface Props {
  columns: number;
  onColumnsChange: (value: number) => void;
  onRowsChange: (value: number) => void;
  rows: number;
}

const DIVIDER_DOTS = [
  { diameter: 2, opacity: 0.18, centerY: 8 },
  { diameter: 3, opacity: 0.36, centerY: 16 },
  { diameter: 4, opacity: 0.64, centerY: 24 },
  { diameter: 3, opacity: 0.36, centerY: 32 },
  { diameter: 2, opacity: 0.18, centerY: 40 },
] as const;

export function AdvancedGridControls({
  columns,
  onColumnsChange,
  onRowsChange,
  rows,
}: Props) {
  const { t } = useTranslation();
  const { colors, touch } = useAppTheme();

  return (
    <View
      style={{
        alignItems: "flex-end",
        flexDirection: "row",
        width: "100%",
      }}
      testID="advanced-grid-controls"
    >
      <View style={{ alignItems: "center", flex: 1, gap: 2 }}>
        <AppText
          align="center"
          style={{ fontWeight: "600", lineHeight: 18 }}
          tone="secondary"
          variant="caption"
        >
          {t("advancedCalibration.columns")}
        </AppText>
        <CompactStepper
          decrementAccessibilityLabel={t("advancedCalibration.decreaseColumns")}
          decrementTestID="advanced-grid-columns-decrement"
          incrementAccessibilityLabel={t("advancedCalibration.increaseColumns")}
          incrementTestID="advanced-grid-columns-increment"
          max={8}
          min={1}
          onChange={onColumnsChange}
          testID="advanced-grid-columns-stepper"
          value={columns}
          valueTestID="advanced-grid-columns-value"
        />
      </View>

      <View
        accessible={false}
        style={{
          height: touch.controlHeight,
          position: "relative",
          width: 12,
        }}
        testID="advanced-grid-divider"
      >
        {DIVIDER_DOTS.map((dot, index) => (
          <View
            key={index}
            style={{
              backgroundColor: colors.highlight,
              borderRadius: dot.diameter / 2,
              height: dot.diameter,
              left: 6 - dot.diameter / 2,
              opacity: dot.opacity,
              position: "absolute",
              top: dot.centerY - dot.diameter / 2,
              width: dot.diameter,
            }}
            testID={`advanced-grid-divider-dot-${index}`}
          />
        ))}
      </View>

      <View style={{ alignItems: "center", flex: 1, gap: 2 }}>
        <AppText
          align="center"
          style={{ fontWeight: "600", lineHeight: 18 }}
          tone="secondary"
          variant="caption"
        >
          {t("advancedCalibration.rows")}
        </AppText>
        <CompactStepper
          decrementAccessibilityLabel={t("advancedCalibration.decreaseRows")}
          decrementTestID="advanced-grid-rows-decrement"
          incrementAccessibilityLabel={t("advancedCalibration.increaseRows")}
          incrementTestID="advanced-grid-rows-increment"
          max={8}
          min={1}
          onChange={onRowsChange}
          testID="advanced-grid-rows-stepper"
          value={rows}
          valueTestID="advanced-grid-rows-value"
        />
      </View>
    </View>
  );
}
