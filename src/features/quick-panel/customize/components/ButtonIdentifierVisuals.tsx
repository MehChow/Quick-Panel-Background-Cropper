import { Lucide } from "@react-native-vector-icons/lucide";
import { Text, View } from "react-native";
import type { ButtonIdentifierLayout } from "../../model/button-identifier-layout";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonIdentifierDefinition } from "../../model/types";
import {
  getButtonIdentifierBackgroundColor,
  type ButtonIdentifierBackgroundTheme,
} from "../../model/button-identifier-color";
import { buttonIdentifierStyles as styles } from "./button-identifier-content";

interface ButtonIdentifierVisualsProps {
  apart?: boolean;
  backgroundTheme: ButtonIdentifierBackgroundTheme;
  color: string;
  constrainLabelWidth?: boolean;
  contentMode: ButtonIdentifierContentMode;
  fontScale?: number;
  identifier: ButtonIdentifierDefinition;
  label: string;
  layout: ButtonIdentifierLayout;
  part?: "all" | "icon" | "label";
}

export function ButtonIdentifierVisuals({
  apart = false,
  backgroundTheme,
  color,
  constrainLabelWidth = true,
  contentMode,
  fontScale = 1,
  identifier,
  label,
  layout,
  part = "all",
}: ButtonIdentifierVisualsProps) {
  const circleColor = getButtonIdentifierBackgroundColor(backgroundTheme);
  const showIcon = contentMode !== "none" && part !== "label";
  const showText = contentMode === "both" && layout.showLabel && part !== "icon";
  const maxLabelWidth = apart ? layout.apartMaxLabelWidth : layout.maxLabelWidth;
  const fontSize = layout.fontSize * fontScale;
  return (
    <>
      {showIcon ? (
        <View
          testID="button-identifier-icon-background"
          style={[
            styles.iconBackground,
            {
              backgroundColor: circleColor,
              borderRadius: layout.iconBackgroundSize / 2,
              height: layout.iconBackgroundSize,
              width: layout.iconBackgroundSize,
            },
          ]}
        >
          <Lucide
            color={color}
            name={identifier.iconName}
            size={layout.iconSize}
          />
        </View>
      ) : null}
      {showText ? (
        <Text
          adjustsFontSizeToFit
          allowFontScaling={false}
          ellipsizeMode="tail"
          maxFontSizeMultiplier={1}
          minimumFontScale={layout.minimumFontScale}
          numberOfLines={1}
          testID="button-identifier-label"
          style={[
            styles.label,
            {
              color: circleColor,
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
        </Text>
      ) : null}
    </>
  );
}
