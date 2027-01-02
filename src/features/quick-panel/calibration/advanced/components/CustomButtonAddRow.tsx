import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { Pressable } from "react-native";

interface Props {
  label: string;
  onPress: () => void;
}

export function CustomButtonAddRow({ label, onPress }: Props) {
  const { colors, radii, spacing, touch } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        alignItems: "center",
        backgroundColor: pressed ? colors.surfacePressed : colors.surfaceActive,
        borderColor: colors.borderStrong,
        borderRadius: radii.action,
        borderWidth: 1,
        flexDirection: "row",
        gap: spacing.compact,
        minHeight: touch.actionHeight,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.compact,
      })}
      testID="add-custom-button-row"
    >
      <Lucide
        accessible={false}
        color={colors.highlight}
        name="circle-plus"
        size={20}
      />
      <AppText
        numberOfLines={2}
        style={{ flex: 1 }}
        tone="ink"
        variant="bodyStrong"
      >
        {label}
      </AppText>
      <Lucide
        accessible={false}
        color={colors.highlight}
        name="chevron-right"
        size={18}
      />
    </Pressable>
  );
}
