import { AppText, ScrollFadeOverlay, useScrollFade } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { Fragment } from "react";
import { Pressable, ScrollView, View } from "react-native";
import {
  getButtonDisplayLabel,
  type BuiltInButtonLabel,
  type ButtonLabelTranslator,
} from "../../../model/button-labels";
import { useReducedMotionEnabled } from "../../../shared/useReducedMotionEnabled";

interface Props {
  labels: BuiltInButtonLabel[];
  selectedLabels: string[];
  translateLabel: ButtonLabelTranslator;
  onToggleLabel: (label: string) => void;
}

export function ButtonCatalogList({
  labels,
  selectedLabels,
  translateLabel,
  onToggleLabel,
}: Props) {
  const { colors, radii, touch } = useAppTheme();
  const isReducedMotion = useReducedMotionEnabled();
  const scrollFade = useScrollFade(0, isReducedMotion);

  return (
    <View
      style={{
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.border,
        borderRadius: radii.action,
        borderWidth: 1,
        flexShrink: 1,
        minHeight: touch.actionHeight + 2,
        overflow: "hidden",
        width: "100%",
      }}
      testID="button-catalog-list"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        onContentSizeChange={scrollFade.onContentSizeChange}
        onLayout={scrollFade.onLayout}
        onScroll={scrollFade.onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        {labels.map((item, index) => {
          const isSelected = selectedLabels.includes(item.label);
          const displayLabel = getButtonDisplayLabel(item.label, translateLabel);
          return (
            <Fragment key={item.id}>
              {index > 0 ? (
                <View style={{ backgroundColor: colors.border, height: 1 }} />
              ) : null}
              <Pressable
                accessibilityLabel={displayLabel}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isSelected }}
                onPress={() => onToggleLabel(item.label)}
                style={({ pressed }) => ({
                  alignItems: "center",
                  backgroundColor: isSelected
                    ? colors.surfaceActive
                    : pressed
                      ? colors.surfacePressed
                      : colors.surfaceElevated,
                  flexDirection: "row",
                  gap: 12,
                  minHeight: touch.actionHeight,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                })}
              >
                <Lucide
                  accessible={false}
                  color={isSelected ? colors.highlight : colors.ink}
                  name={item.iconName}
                  size={16}
                />
                <AppText
                  style={{
                    flex: 1,
                    fontWeight: isSelected ? "600" : "500",
                    lineHeight: 20,
                  }}
                  tone={isSelected ? "highlight" : "ink"}
                  variant="body"
                >
                  {displayLabel}
                </AppText>
                {isSelected ? (
                  <Lucide
                    accessible={false}
                    color={colors.highlight}
                    name="check"
                    size={18}
                  />
                ) : null}
              </Pressable>
            </Fragment>
          );
        })}
      </ScrollView>
      <ScrollFadeOverlay
        color={colors.surfaceElevated}
        height={28}
        opacity={scrollFade.opacity}
        testID="button-catalog-scroll-fade"
      />
    </View>
  );
}
