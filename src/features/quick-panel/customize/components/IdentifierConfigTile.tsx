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
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const compact = width < 360;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => ({
        alignItems: "center",
        backgroundColor: pressed ? colors.surfacePressed : "transparent",
        flex: 1,
        flexDirection: "row",
        gap: compact ? 4 : 6,
        height: "100%",
        justifyContent: "space-between",
        paddingHorizontal: compact ? 10 : 14,
      })}
    >
      <View
        style={{
          flex: 1,
          gap: 4,
          justifyContent: "center",
          minWidth: 0,
        }}
      >
        <View
          style={{
            alignItems: "center",
            flexDirection: "row",
            gap: 5,
          }}
        >
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{
              alignItems: "center",
              height: 14,
              justifyContent: "center",
              width: 14,
            }}
          >
            <Lucide color={colors.highlight} name={icon} size={13} />
          </View>
          <AppText
            numberOfLines={1}
            tone="muted"
            variant="micro"
            style={[
              {
                flex: 1,
                fontSize: 12,
                fontWeight: "500",
                lineHeight: 16,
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
            height: 20,
          }}
        >
          {valueContent}
        </View>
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
        <Lucide color={colors.muted} name="chevron-right" size={16} />
      </View>
    </Pressable>
  );
}
