import { PercentageSlider, SegmentedControl } from "@/components/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type { ButtonCustomizeControlsProps } from "./ButtonCustomizeControls";

// Retain the existing axis adjustments until the Position sheet replaces them.
export function ButtonAdjustmentSlider(props: ButtonCustomizeControlsProps) {
  const { t } = useTranslation();
  const [axis, setAxis] = useState<"horizontal" | "vertical">("horizontal");
  const { hasHorizontalButtons, hasVerticalButtons } = props;
  if ((!hasHorizontalButtons && !hasVerticalButtons) || props.buttonIdentifierContentMode === "none") {
    return null;
  }
  const horizontal = hasHorizontalButtons && (!hasVerticalButtons || axis === "horizontal");
  return (
    <View style={{ gap: 6 }}>
      {hasHorizontalButtons && hasVerticalButtons && (
        <SegmentedControl value={axis} onValueChange={setAxis} options={[
          { label: t("customize.buttonAdjustmentHorizontalTab"), value: "horizontal", testID: "button-adjustment-horizontal-tab" },
          { label: t("customize.buttonAdjustmentVerticalTab"), value: "vertical", testID: "button-adjustment-vertical-tab" },
        ]} />
      )}
      <PercentageSlider
        label={t(horizontal ? "customize.horizontalIdentifierPosition" : "customize.verticalIdentifierPosition")}
        testID={horizontal ? "horizontal-identifier-position-slider" : "vertical-identifier-position-slider"}
        value={horizontal ? props.horizontalIdentifierPosition : props.verticalIdentifierPosition}
        onValueChange={horizontal ? props.onHorizontalIdentifierPositionChange : props.onVerticalIdentifierPositionChange}
        onSlidingComplete={horizontal ? props.onHorizontalIdentifierPositionCommit : props.onVerticalIdentifierPositionCommit}
      />
    </View>
  );
}
