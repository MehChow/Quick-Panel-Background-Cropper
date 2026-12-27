import { Lucide } from "@react-native-vector-icons/lucide";
import { StyleSheet, Text, View } from "react-native";
import type { ButtonIdentifierAppearance } from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonIdentifierLayout } from "../../model/button-identifier-layout";
import type { ButtonIdentifierDefinition } from "../../model/types";
import { buttonIdentifierStyles as styles } from "./button-identifier-content";

interface ButtonIdentifierVisualsProps {
  apart?: boolean;
  appearance: ButtonIdentifierAppearance;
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
  appearance,
  constrainLabelWidth = true,
  contentMode,
  fontScale = 1,
  identifier,
  label,
  layout,
  part = "all",
}: ButtonIdentifierVisualsProps) {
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
          <View
            pointerEvents="none"
            testID="button-identifier-icon-background"
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: appearance.circle.color,
                borderRadius: layout.iconBackgroundSize / 2,
                opacity: appearance.circle.opacity / 100,
              },
            ]}
          />
          <View
            testID="button-identifier-icon-glyph"
            style={{ opacity: appearance.icon.opacity / 100 }}
          >
            <Lucide
              color={appearance.icon.color}
              name={identifier.iconName}
              size={layout.iconSize}
            />
          </View>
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
              color: appearance.label.color,
              fontSize,
              lineHeight: fontSize * 1.2,
              maxWidth: constrainLabelWidth ? maxLabelWidth : undefined,
              opacity: appearance.label.opacity / 100,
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
