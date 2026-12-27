import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";

interface Props {
  identifiers: boolean;
  mode: ButtonIdentifierContentMode;
  onChange: (identifiers: boolean) => void;
}

const slide = LinearTransition.duration(200);

export function ButtonAdjustmentTabs({ identifiers, mode, onChange }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: "row", height: 48, gap: 2 }}>
      {[false, true].map((isIdentifiers) => {
        const selected = identifiers === isIdentifiers;
        const color = selected ? colors.highlight : colors.muted;
        const label = t(isIdentifiers ? "customize.identifiersTab" : "customize.buttonAdjustmentImageTab");
        return (
          <Pressable key={label} accessibilityRole="tab" accessibilityLabel={label}
            accessibilityState={{ selected }} onPress={() => onChange(isIdentifiers)}
            testID={isIdentifiers ? "button-adjustment-identifier-tab" : "button-adjustment-image-tab"}
            style={{ flex: 1, alignItems: "center", justifyContent: "center", flexDirection: "row",
              borderBottomColor: colors.borderStrong, borderBottomWidth: 1, gap: 6, paddingBottom: 5 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Lucide name={!isIdentifiers ? "image" : mode === "none" ? "eye-off" : "star"}
                color={color} size={18} />
              {isIdentifiers && mode === "both" && (
                <View style={{ gap: 3, marginLeft: 2 }}>
                  {[8, 6].map((width) => <View key={width} style={{ height: 2, width, backgroundColor: color }} />)}
                </View>
              )}
            </View>
            <AppText align="center" variant="bodyStrong" tone={selected ? "highlight" : "muted"}
              style={{ flexShrink: 1 }}>{label}</AppText>
          </Pressable>
        );
      })}
      <Animated.View layout={slide} pointerEvents="none" style={{
        position: "absolute", bottom: 0, height: 3, width: "50%", left: identifiers ? "50%" : 0,
        backgroundColor: colors.highlight, borderRadius: 2,
      }} />
    </View>
  );
}
