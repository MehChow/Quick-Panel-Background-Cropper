import { Lucide } from "@react-native-vector-icons/lucide";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedProps, useAnimatedStyle } from "react-native-reanimated";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonIdentifierLayout } from "../../model/button-identifier-layout";
import type { ButtonIdentifierDefinition } from "../../model/types";
import type { AnimatedButtonIdentifierAppearance } from "./button-identifier-animated-appearance";
import { buttonIdentifierStyles as styles } from "./button-identifier-content";

const AnimatedLucide = Animated.createAnimatedComponent(Lucide);

interface AnimatedButtonIdentifierVisualsProps {
  apart?: boolean;
  appearance: AnimatedButtonIdentifierAppearance;
  constrainLabelWidth?: boolean;
  contentMode: ButtonIdentifierContentMode;
  fontScale?: number;
  identifier: ButtonIdentifierDefinition;
  label: string;
  layout: ButtonIdentifierLayout;
  part?: "all" | "icon" | "label";
}

export function AnimatedButtonIdentifierVisuals({
  apart = false,
  appearance,
  constrainLabelWidth = true,
  contentMode,
  fontScale = 1,
  identifier,
  label,
  layout,
  part = "all",
}: AnimatedButtonIdentifierVisualsProps) {
  const iconProps = useAnimatedProps(() => ({
    color: appearance.iconColor.get(),
  }));
  const circleStyle = useAnimatedStyle(() => ({
    backgroundColor: appearance.circleColor.get(),
    opacity: appearance.circleOpacity.get(),
  }));
  const iconOpacityStyle = useAnimatedStyle(() => ({
    opacity: appearance.iconOpacity.get(),
  }));
  const labelStyle = useAnimatedStyle(() => ({
    color: appearance.labelColor.get(),
    opacity: appearance.labelOpacity.get(),
  }));
  const showIcon = contentMode !== "none" && part !== "label";
  const showText = contentMode === "both" && layout.showLabel && part !== "icon";
  const maxLabelWidth = apart ? layout.apartMaxLabelWidth : layout.maxLabelWidth;
  const fontSize = layout.fontSize * fontScale;
  return (
    <>
      {showIcon ? (
        <View
          testID="button-identifier-icon-container"
          style={[
            styles.iconBackground,
            {
              height: layout.iconBackgroundSize,
              width: layout.iconBackgroundSize,
            },
          ]}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { borderRadius: layout.iconBackgroundSize / 2 },
              circleStyle,
            ]}
            testID="button-identifier-icon-background"
          />
          <Animated.View
            style={iconOpacityStyle}
            testID="button-identifier-icon-glyph"
          >
            <AnimatedLucide
              animatedProps={iconProps}
              name={identifier.iconName}
              size={layout.iconSize}
            />
          </Animated.View>
        </View>
      ) : null}
      {showText ? (
        <Animated.Text
          adjustsFontSizeToFit
          allowFontScaling={false}
          ellipsizeMode="tail"
          maxFontSizeMultiplier={1}
          minimumFontScale={layout.minimumFontScale}
          numberOfLines={1}
          testID="button-identifier-label"
          style={[
            styles.label,
            labelStyle,
            {
              fontSize,
              lineHeight: fontSize * 1.2,
              maxWidth: constrainLabelWidth ? maxLabelWidth : undefined,
              // Keep the final glyph clear of Android's measured text edge.
              paddingRight: fontSize * 0.2,
            },
            apart && styles.apartLabelText,
            layout.kind === "corner" && [
              styles.cornerLabel,
              {
                marginBottom: layout.cornerLabelInset,
                marginRight: layout.cornerLabelInset,
              },
            ],
          ]}
        >
          {label}
        </Animated.Text>
      ) : null}
    </>
  );
}
