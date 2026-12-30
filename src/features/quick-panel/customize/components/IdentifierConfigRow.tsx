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
          : colors.configurationRow,
        borderColor: colors.configurationBorder,
        borderRadius: radii.action,
        borderWidth: 1,
        flexDirection: "row",
        minHeight: 48,
      })}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          alignItems: "center",
          height: 48,
          justifyContent: "center",
          width: 48,
        }}
      >
        <Lucide color={colors.highlight} name={icon} size={20} />
      </View>
      <AppText
        numberOfLines={1}
        tone="ink"
        variant="bodyStrong"
        style={[{ flex: 1, lineHeight: 21 }, getInlineIconLabelStyle(title)]}
      >
        {title}
      </AppText>
      <View style={{ alignItems: "center", flexDirection: "row" }}>
        {trailingContent}
      </View>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          alignItems: "center",
          height: 48,
          justifyContent: "center",
          width: 48,
        }}
      >
        <Lucide color={colors.highlight} name="chevron-right" size={18} />
      </View>
    </Pressable>
  );
}
