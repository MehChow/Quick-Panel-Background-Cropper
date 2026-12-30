import { PercentageSlider } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useReducedMotionEnabled } from "../../shared/useReducedMotionEnabled";
import type { ButtonCustomizeControlState } from "../hooks/useButtonCustomizeControls";
import { ButtonAdjustmentTabs } from "./ButtonAdjustmentTabs";
import { IdentifiersTabContent } from "./IdentifiersTabContent";

const fadeIn = FadeIn.duration(200);
const fadeOut = FadeOut.duration(200);

export interface ButtonCustomizeControlsProps {
  buttonControls: ButtonCustomizeControlState;
  identifiers?: boolean;
  onOpenButtonIdentifierAppearance: () => void;
  onOpenButtonIdentifierPosition?: () => void;
  onTabChange?: (value: boolean) => void;
}

export function ButtonCustomizeControls({
  buttonControls,
  identifiers = false,
  onOpenButtonIdentifierAppearance,
  onOpenButtonIdentifierPosition,
  onTabChange,
}: ButtonCustomizeControlsProps) {
  const { t } = useTranslation();
  const { height } = useWindowDimensions();
  const isReducedMotion = useReducedMotionEnabled();
  // Keep total height below the preview identical across tabs and content modes:
  // Image tab includes the 48 dp secondary action row + 10 dp gap in CustomizeActions.
  const toolHeight = (height < 720 ? 104 : 144) + (identifiers ? 58 : 0);

  return (
    <View style={{ width: "100%" }}>
      <ButtonAdjustmentTabs
        identifiers={identifiers}
        mode={buttonControls.buttonIdentifierContentMode}
        onChange={(value) => onTabChange?.(value)}
      />
      <View
        testID="button-customize-tool-slot"
        style={{ height: toolHeight, overflow: "hidden", width: "100%" }}
      >
        <Animated.View
          key={String(identifiers)}
          entering={isReducedMotion ? undefined : fadeIn}
          exiting={isReducedMotion ? undefined : fadeOut}
          style={[
            StyleSheet.absoluteFill,
            identifiers ? undefined : { justifyContent: "center" },
          ]}
        >
          {identifiers ? (
            <IdentifiersTabContent
              buttonIdentifierAppearance={buttonControls.buttonIdentifierAppearance}
              buttonIdentifierArrangement={buttonControls.placement.buttonIdentifierArrangement}
              buttonIdentifierContentMode={buttonControls.buttonIdentifierContentMode}
              layout={buttonControls.layout}
              onButtonIdentifierContentModeChange={buttonControls.setButtonIdentifierContentMode}
              onOpenButtonIdentifierAppearance={onOpenButtonIdentifierAppearance}
              onOpenButtonIdentifierPosition={onOpenButtonIdentifierPosition}
            />
          ) : (
            <PercentageSlider
              label={t("customize.buttonPanelOpacity")}
              onSlidingComplete={buttonControls.commitButtonPanelOpacity}
              onValueChange={buttonControls.setButtonPanelOpacity}
              testID="button-panel-opacity-slider"
              value={buttonControls.buttonPanelOpacity}
            />
          )}
        </Animated.View>
      </View>
    </View>
  );
}
