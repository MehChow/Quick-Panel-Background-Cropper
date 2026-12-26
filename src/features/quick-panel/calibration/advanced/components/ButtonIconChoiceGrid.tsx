import { ScrollFadeOverlay, useScrollFade } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { Pressable, ScrollView, View } from "react-native";
import type { CustomButtonIconId } from "../../../model/button-labels";
import { useReducedMotionEnabled } from "../../../shared/useReducedMotionEnabled";

export interface ButtonIconChoice {
  id: CustomButtonIconId;
  label: string;
}

interface ButtonIconChoiceGridProps {
  choices: ButtonIconChoice[];
  maxHeight: number;
  selectedIconId: CustomButtonIconId | null;
  onSelect: (iconId: CustomButtonIconId) => void;
  testID: string;
}

export function ButtonIconChoiceGrid({
  choices,
  maxHeight,
  selectedIconId,
  onSelect,
  testID,
}: ButtonIconChoiceGridProps) {
  const { colors, radii, touch } = useAppTheme();
  const isReducedMotion = useReducedMotionEnabled();
  const scrollFade = useScrollFade(
    choices.length > 12 ? 1 : 0,
    isReducedMotion,
    maxHeight,
  );
  const rows = Array.from(
    { length: Math.ceil(choices.length / 4) },
    (_, rowIndex) => choices.slice(rowIndex * 4, rowIndex * 4 + 4),
  );

  return (
    <View style={{ height: maxHeight, overflow: "hidden", width: "100%" }}>
      <ScrollView
        contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        onContentSizeChange={scrollFade.onContentSizeChange}
        onLayout={scrollFade.onLayout}
        onScroll={scrollFade.onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={{ maxHeight }}
        testID={testID}
      >
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={{ flexDirection: "row", gap: 10 }}>
            {Array.from({ length: 4 }, (_, columnIndex) => {
              const choice = row[columnIndex];
              if (!choice) {
                return (
                  <View
                    key={`spacer-${columnIndex}`}
                    style={{ flex: 1, height: touch.controlHeight }}
                  />
                );
              }
              const isSelected = selectedIconId === choice.id;
              return (
                <Pressable
                  key={choice.id}
                  accessibilityLabel={choice.label}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => onSelect(choice.id)}
                  style={({ pressed }) => ({
                    alignItems: "center",
                    backgroundColor: isSelected
                      ? colors.surfaceActive
                      : pressed
                        ? colors.surfacePressed
                        : colors.surfaceElevated,
                    borderColor: isSelected ? colors.highlight : colors.border,
                    borderRadius: radii.action,
                    borderWidth: isSelected ? 2 : 1,
                    flex: 1,
                    height: touch.controlHeight,
                    justifyContent: "center",
                  })}
                >
                  <Lucide
                    accessible={false}
                    color={isSelected ? colors.highlight : colors.secondary}
                    name={choice.id}
                    size={20}
                  />
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>
      <ScrollFadeOverlay
        color={colors.surface}
        height={38}
        opacity={scrollFade.opacity}
        testID={`${testID}-fade`}
      />
    </View>
  );
}
