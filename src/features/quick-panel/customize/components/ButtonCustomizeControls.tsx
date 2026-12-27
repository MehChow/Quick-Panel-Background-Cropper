import { PercentageSlider } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import type { ButtonIdentifierBackgroundTheme } from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import { useReducedMotionEnabled } from "../../shared/useReducedMotionEnabled";
import { ButtonAdjustmentTabs } from "./ButtonAdjustmentTabs";
import { IdentifiersTabContent } from "./IdentifiersTabContent";

const fadeIn = FadeIn.duration(200);
const fadeOut = FadeOut.duration(200);

export interface ButtonCustomizeControlsProps {
  buttonIdentifierBackgroundTheme: ButtonIdentifierBackgroundTheme;
  buttonIdentifierColor: string;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  buttonPanelOpacity: number;
  hasCornerButtons?: boolean;
  hasHorizontalButtons: boolean;
  hasSingleButtons?: boolean;
  hasVerticalButtons: boolean;
  horizontalIdentifierPosition: number;
  identifiers?: boolean;
  onButtonIdentifierContentModeChange: (
    value: ButtonIdentifierContentMode,
  ) => void;
  onButtonPanelOpacityChange: (value: number) => void;
  onButtonPanelOpacityCommit: (value: number) => void;
  onHorizontalIdentifierPositionChange: (value: number) => void;
  onHorizontalIdentifierPositionCommit: (value: number) => void;
  onOpenButtonIdentifierAppearance: () => void;
  onOpenButtonIdentifierPosition?: () => void;
  onTabChange?: (value: boolean) => void;
  onVerticalIdentifierPositionChange: (value: number) => void;
  onVerticalIdentifierPositionCommit: (value: number) => void;
  verticalIdentifierPosition: number;
}

export function ButtonCustomizeControls(props: ButtonCustomizeControlsProps) {
  const { t } = useTranslation();
  const { height } = useWindowDimensions();
  const isReducedMotion = useReducedMotionEnabled();
  const {
    identifiers = false,
    onTabChange,
    buttonIdentifierContentMode,
  } = props;
  // Keep total height below the preview identical across tabs and content modes:
  // Image tab includes the 48 dp secondary action row + 10 dp gap in CustomizeActions.
  const toolHeight = (height < 720 ? 104 : 144) + (identifiers ? 58 : 0);

  return (
    <View style={{ width: "100%" }}>
      <ButtonAdjustmentTabs
        identifiers={identifiers}
        mode={buttonIdentifierContentMode}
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
            <IdentifiersTabContent {...props} />
          ) : (
            <PercentageSlider
              label={t("customize.buttonPanelOpacity")}
              onSlidingComplete={props.onButtonPanelOpacityCommit}
              onValueChange={props.onButtonPanelOpacityChange}
              testID="button-panel-opacity-slider"
              value={props.buttonPanelOpacity}
            />
          )}
        </Animated.View>
      </View>
    </View>
  );
}
