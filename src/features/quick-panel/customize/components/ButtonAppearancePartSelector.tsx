import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import {
  getVisibleIdentifierParts,
  type ButtonIdentifierAppearance,
  type ButtonIdentifierPart,
} from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import { ButtonAppearanceSwatch } from "./ButtonAppearanceSwatch";

interface ButtonAppearancePartSelectorProps {
  appearance: ButtonIdentifierAppearance;
  contentMode: ButtonIdentifierContentMode;
  onSelect: (part: ButtonIdentifierPart) => void;
  selectedPart: ButtonIdentifierPart;
}

const partLabelKeys: Record<ButtonIdentifierPart, string> = {
  circle: "customize.appearancePartCircle",
  icon: "customize.appearancePartIcon",
  label: "customize.appearancePartLabel",
};

export function ButtonAppearancePartSelector({
  appearance,
  contentMode,
  onSelect,
  selectedPart,
}: ButtonAppearancePartSelectorProps) {
  const { t } = useTranslation();
  const { colors, radii } = useAppTheme();
  const parts = getVisibleIdentifierParts(contentMode);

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
        minHeight: 48,
        padding: 4,
        width: "100%",
      }}
      testID="appearance-part-selector"
    >
      {parts.map((part) => {
        const selected = selectedPart === part;
        const partState = appearance[part];
        return (
          <Pressable
            key={part}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onSelect(part)}
            testID={`appearance-part-${part}`}
            style={({ pressed }) => ({
              alignItems: "center",
              backgroundColor: pressed
                ? colors.surfacePressed
                : selected
                  ? colors.surfaceActive
                  : "transparent",
              borderColor: selected ? colors.borderStrong : "transparent",
              borderRadius: radii.small,
              borderWidth: selected ? 1 : 0,
              flex: 1,
              flexDirection: "row",
              gap: 6,
              justifyContent: "center",
              minHeight: 40,
              paddingHorizontal: 8,
            })}
          >
            <ButtonAppearanceSwatch
              color={partState.color}
              opacity={partState.opacity}
              size={12}
              testID={`appearance-part-swatch-${part}`}
            />
            <AppText
              numberOfLines={1}
              tone={selected ? "highlight" : "secondary"}
              variant="bodyStrong"
              style={{ fontSize: 14, lineHeight: 18 }}
            >
              {t(partLabelKeys[part])}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
