import { useAppTheme } from "@/theme";
import { Pressable, View } from "react-native";
import { AppText } from "./AppText";

export interface SegmentedOption<T extends string> {
  label: string;
  testID?: string;
  value: T;
}

export interface SegmentedControlProps<T extends string> {
  onValueChange: (value: T) => void;
  options: readonly SegmentedOption<T>[];
  testID?: string;
  value: T;
}

export function SegmentedControl<T extends string>({
  onValueChange,
  options,
  testID,
  value,
}: SegmentedControlProps<T>) {
  const { colors, radii, touch } = useAppTheme();

  return (
    <View
      accessibilityRole="tablist"
      style={{
        alignItems: "center",
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.border,
        borderRadius: radii.action,
        borderWidth: 1,
        flexDirection: "row",
        gap: 4,
        minHeight: touch.controlHeight,
        padding: 4,
        width: "100%",
      }}
      testID={testID}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onValueChange(option.value)}
            style={({ pressed }) => ({
              alignItems: "center",
              backgroundColor: selected
                ? colors.surfaceActive
                : pressed
                  ? colors.surfacePressed
                  : "transparent",
              borderColor: selected ? colors.borderStrong : "transparent",
              borderRadius: radii.small,
              borderWidth: 1,
              flex: 1,
              justifyContent: "center",
              minHeight: touch.controlHeight - 8,
              paddingHorizontal: 8,
              paddingVertical: 6,
            })}
            testID={option.testID}
          >
            <AppText
              align="center"
              numberOfLines={2}
              style={{ fontWeight: selected ? "600" : "500" }}
              tone={selected ? "highlight" : "secondary"}
              variant="caption"
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
