import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  type LayoutChangeEvent,
  Pressable,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import { useReducedMotionEnabled } from "../../shared/useReducedMotionEnabled";
import { IdentifierModeSymbol } from "./IdentifierModeSymbol";
import { getInlineIconLabelStyle } from "./inline-icon-label-alignment";

interface ButtonAdjustmentTabsProps {
  identifiers: boolean;
  mode: ButtonIdentifierContentMode;
  onChange: (identifiers: boolean) => void;
}

interface TabFrame {
  width: number;
  x: number;
}

const slide = LinearTransition.duration(200);

export function ButtonAdjustmentTabs({
  identifiers,
  mode,
  onChange,
}: ButtonAdjustmentTabsProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const isReducedMotion = useReducedMotionEnabled();
  const [frames, setFrames] = useState<Partial<Record<"image" | "identifiers", TabFrame>>>({});
  const isNarrow = width < 360;
  const modeSuffix = mode === "both" ? "Both" : mode === "icon" ? "Icon" : "None";
  const modeLabel = t(`customize.buttonIdentifierContent${modeSuffix}`);
  const activeFrame = frames[identifiers ? "identifiers" : "image"];

  const recordTabLayout = (key: "image" | "identifiers") => (event: LayoutChangeEvent) => {
    const { x, width: tabWidth } = event.nativeEvent.layout;
    setFrames((current) =>
      current[key]?.x === x && current[key]?.width === tabWidth
        ? current
        : { ...current, [key]: { x, width: tabWidth } },
    );
  };

  return (
    <View
      accessibilityRole="tablist"
      style={{ flexDirection: "row", gap: 2, height: 48 }}
    >
      {([false, true] as const).map((isIdentifiers) => {
        const selected = identifiers === isIdentifiers;
        const color = selected ? colors.highlight : colors.secondary;
        const label = t(
          isIdentifiers
            ? "customize.identifiersTab"
            : "customize.buttonAdjustmentImageTab",
        );
        const key = isIdentifiers ? "identifiers" : "image";
        return (
          <Pressable
            key={key}
            accessibilityLabel={label}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityValue={isIdentifiers ? { text: modeLabel } : undefined}
            onLayout={recordTabLayout(key)}
            onPress={() => onChange(isIdentifiers)}
            testID={
              isIdentifiers
                ? "button-adjustment-identifier-tab"
                : "button-adjustment-image-tab"
            }
            style={{
              alignItems: "center",
              borderBottomColor: colors.borderStrong,
              borderBottomWidth: 1,
              flex: isNarrow ? undefined : 1,
              flexDirection: "row",
              flexGrow: isNarrow ? (isIdentifiers ? 1.35 : 1) : 1,
              gap: 6,
              justifyContent: "center",
              paddingBottom: 5,
              paddingHorizontal: 4,
            }}
          >
            {isIdentifiers ? (
              <IdentifierModeSymbol
                color={color}
                mode={mode}
                testID={`button-adjustment-identifier-symbol-${mode}`}
              />
            ) : (
              <View
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={{
                  alignItems: "center",
                  height: 18,
                  justifyContent: "center",
                  width: 22,
                }}
              >
                <Lucide color={color} name="image" size={18} />
              </View>
            )}
            <AppText
              align="center"
              numberOfLines={1}
              tone={selected ? "highlight" : "secondary"}
              variant="body"
              style={[
                {
                  flexShrink: 1,
                  fontWeight: selected ? "700" : "500",
                },
                getInlineIconLabelStyle(label),
              ]}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
      <Animated.View
        layout={isReducedMotion ? undefined : slide}
        pointerEvents="none"
        testID="button-adjustment-tab-indicator"
        style={{
          backgroundColor: colors.highlight,
          borderRadius: 1,
          bottom: 0,
          height: 3,
          left: activeFrame ? activeFrame.x : identifiers ? "50%" : 0,
          position: "absolute",
          width: activeFrame ? activeFrame.width : "50%",
        }}
      />
    </View>
  );
}
