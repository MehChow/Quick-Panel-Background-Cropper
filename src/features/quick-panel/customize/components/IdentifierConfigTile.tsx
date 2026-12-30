import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide, type LucideIconName } from "@react-native-vector-icons/lucide";
import type { ReactNode } from "react";
import { Pressable, useWindowDimensions, View } from "react-native";
import { getInlineIconLabelStyle } from "./inline-icon-label-alignment";

export interface IdentifierConfigTileProps {
  accessibilityLabel: string;
  icon: LucideIconName;
  onPress: () => void;
  testID: string;
  title: string;
  valueContent: ReactNode;
}

export function IdentifierConfigTile({
  accessibilityLabel,
  icon,
  onPress,
  testID,
  title,
  valueContent,
}: IdentifierConfigTileProps) {
  const { colors, radii } = useAppTheme();
  const { width } = useWindowDimensions();
  const compact = width < 360;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => ({
        backgroundColor: pressed
          ? colors.surfacePressed
          : colors.configurationRow,
        borderColor: colors.configurationBorder,
        borderRadius: radii.action,
        borderWidth: 1,
        flex: 1,
        gap: 6,
        justifyContent: "space-between",
        minHeight: 66,
        paddingHorizontal: compact ? 10 : 12,
        paddingVertical: 10,
      })}
    >
      <View
        style={{
          alignItems: "center",
          flexDirection: "row",
          gap: compact ? 6 : 8,
        }}
      >
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            alignItems: "center",
            height: 20,
            justifyContent: "center",
            width: compact ? 18 : 20,
          }}
        >
          <Lucide color={colors.highlight} name={icon} size={compact ? 17 : 18} />
        </View>
        <AppText
          numberOfLines={1}
          tone="ink"
          variant="bodyStrong"
          style={[
            {
              flex: 1,
              fontSize: compact ? 14 : 15,
              lineHeight: 20,
            },
            getInlineIconLabelStyle(title),
          ]}
        >
          {title}
        </AppText>
      </View>
      <View
        style={{
          alignItems: "center",
          flexDirection: "row",
          gap: 6,
          justifyContent: "space-between",
          minHeight: 20,
        }}
      >
        <View
          style={{
            alignItems: "center",
            flex: 1,
            flexDirection: "row",
          }}
        >
          {valueContent}
        </View>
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
          <Lucide color={colors.highlight} name="chevron-right" size={16} />
        </View>
      </View>
    </Pressable>
  );
}
