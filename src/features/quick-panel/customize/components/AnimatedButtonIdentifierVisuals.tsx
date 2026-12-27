import { Lucide } from "@react-native-vector-icons/lucide";
import Animated, { useAnimatedProps, useAnimatedStyle } from "react-native-reanimated";
import type { ButtonIdentifierLayout } from "../../model/button-identifier-layout";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonIdentifierDefinition } from "../../model/types";
import type { AnimatedButtonIdentifierAppearance } from "./button-identifier-animated-appearance";
import { buttonIdentifierStyles as styles } from "./button-identifier-content";

const AnimatedLucide = Animated.createAnimatedComponent(Lucide);

interface AnimatedButtonIdentifierVisualsProps {
  appearance: AnimatedButtonIdentifierAppearance;
  contentMode: ButtonIdentifierContentMode;
  identifier: ButtonIdentifierDefinition;
  label: string;
  layout: ButtonIdentifierLayout;
}

export function AnimatedButtonIdentifierVisuals({
  appearance,
  contentMode,
  identifier,
  label,
  layout,
}: AnimatedButtonIdentifierVisualsProps) {
  const iconProps = useAnimatedProps(() => ({ color: appearance.color.get() }));
  const circleStyle = useAnimatedStyle(() => ({
    backgroundColor: appearance.circleColor.get(),
  }));
  const labelStyle = useAnimatedStyle(() => ({
    color: appearance.circleColor.get(),
  }));
  const showIcon = contentMode !== "none";
  const showText = contentMode === "both" && layout.showLabel;
  return (
    <>
      {showIcon ? (
        <Animated.View
          style={[
            styles.iconBackground,
            circleStyle,
            {
              borderRadius: layout.iconBackgroundSize / 2,
              height: layout.iconBackgroundSize,
              width: layout.iconBackgroundSize,
            },
          ]}
          testID="button-identifier-icon-background"
        >
          <AnimatedLucide
            animatedProps={iconProps}
            name={identifier.iconName}
            size={layout.iconSize}
          />
        </Animated.View>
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
              fontSize: layout.fontSize,
              lineHeight: layout.fontSize * 1.2,
              maxWidth: layout.maxLabelWidth,
              // Keep the final glyph clear of Android's measured text edge.
              paddingRight: layout.fontSize * 0.2,
            },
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
