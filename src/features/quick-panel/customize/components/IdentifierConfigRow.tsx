import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide, type LucideIconName } from "@react-native-vector-icons/lucide";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { getInlineIconLabelStyle } from "./inline-icon-label-alignment";

interface IdentifierConfigRowProps {
  accessibilityLabel: string;
  icon: LucideIconName;
  onPress: () => void;
  testID: string;
  title: string;
  trailingContent: ReactNode;
}

export function IdentifierConfigRow({
  accessibilityLabel,
  icon,
  onPress,
  testID,
  title,
  trailingContent,
}: IdentifierConfigRowProps) {
  const { colors, radii } = useAppTheme();

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => ({
        alignItems: "center",
        backgroundColor: pressed
          ? colors.surfacePressed
          : colors.surfaceElevated,
        borderColor: colors.border,
        borderRadius: radii.action,
        borderWidth: 1,
        flexDirection: "row",
        gap: 10,
        height: 48,
        paddingHorizontal: 14,
      })}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          alignItems: "center",
          height: 20,
          justifyContent: "center",
          width: 20,
        }}
      >
        <Lucide color={colors.highlight} name={icon} size={18} />
      </View>
      <AppText
        numberOfLines={1}
        tone="ink"
        variant="bodyStrong"
        style={[{ flex: 1, lineHeight: 20 }, getInlineIconLabelStyle(title)]}
      >
        {title}
      </AppText>
      <View style={{ alignItems: "center", flexDirection: "row", gap: 10 }}>
        {trailingContent}
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            alignItems: "center",
            height: 20,
            justifyContent: "center",
            width: 16,
          }}
        >
          <Lucide color={colors.muted} name="chevron-right" size={16} />
        </View>
      </View>
    </Pressable>
  );
}
