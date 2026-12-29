import { useAppTheme } from "@/theme";
import { Lucide, type LucideIconName } from "@react-native-vector-icons/lucide";
import { Pressable, View } from "react-native";
import { AppText } from "./AppText";
import { ToggleIndicator } from "./ToggleIndicator";

export interface ToggleRowProps {
  icon: LucideIconName;
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

export function ToggleRow({ icon, label, value, onValueChange }: ToggleRowProps) {
  const { colors, spacing, touch } = useAppTheme();
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
      style={({ pressed }) => ({
        alignItems: "center",
        backgroundColor: pressed ? colors.surfacePressed : colors.surfaceElevated,
        flexDirection: "row",
        gap: spacing.compact,
        minHeight: touch.actionHeight,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
      })}
    >
      <Lucide name={icon} size={18} color={value ? colors.highlight : colors.muted} />
      <AppText style={{ flex: 1, fontWeight: "500" }}>{label}</AppText>
      <View pointerEvents="none" importantForAccessibility="no-hide-descendants">
        <ToggleIndicator value={value} />
      </View>
    </Pressable>
  );
}
