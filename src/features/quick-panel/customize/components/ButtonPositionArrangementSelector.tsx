import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import type { ButtonIdentifierArrangement } from "../../model/button-identifier-layout";

interface ButtonPositionArrangementSelectorProps {
  onChange: (value: ButtonIdentifierArrangement) => void;
  value: ButtonIdentifierArrangement;
}

const options: readonly {
  key: ButtonIdentifierArrangement;
  labelKey: string;
  testID: string;
}[] = [
  {
    key: "together",
    labelKey: "customize.positionArrangementTogether",
    testID: "position-arrangement-together",
  },
  {
    key: "apart",
    labelKey: "customize.positionArrangementApart",
    testID: "position-arrangement-apart",
  },
];

export function ButtonPositionArrangementSelector({
  onChange,
  value,
}: ButtonPositionArrangementSelectorProps) {
  const { t } = useTranslation();
  const { colors, radii } = useAppTheme();

  return (
    <View style={{ gap: 8, width: "100%" }}>
      <AppText
        tone="secondary"
        variant="bodyStrong"
        style={{ fontSize: 14, lineHeight: 20 }}
      >
        {t("customize.positionArrangementTitle")}
      </AppText>
      <View
        accessibilityRole="radiogroup"
        style={{ flexDirection: "row", gap: 10, width: "100%" }}
      >
        {options.map((option) => {
          const selected = value === option.key;
          const tint = selected ? colors.highlight : colors.secondary;
          return (
            <Pressable
              key={option.key}
              accessibilityLabel={t(option.labelKey)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => onChange(option.key)}
              testID={option.testID}
              style={({ pressed }) => ({
                alignItems: "center",
                backgroundColor: selected
                  ? colors.surfaceActive
                  : pressed
                    ? colors.surfacePressed
                    : colors.surfaceElevated,
                borderColor: selected
                  ? colors.highlight
                  : colors.configurationBorder,
                borderRadius: radii.action,
                borderWidth: 1.4,
                flex: 1,
                gap: 4,
                minHeight: 64,
                paddingHorizontal: 10,
                paddingVertical: 9,
              })}
            >
              <View
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={{
                  backgroundColor: colors.canvas,
                  borderRadius: 12,
                  height: 24,
                  width: 96,
                }}
              >
                <View
                  style={{
                    backgroundColor: tint,
                    borderRadius: 7,
                    height: 14,
                    left: option.key === "together" ? 23 : 8,
                    position: "absolute",
                    top: 5,
                    width: 14,
                  }}
                />
                <View
                  style={{
                    backgroundColor: tint,
                    borderRadius: 2.5,
                    height: 5,
                    left: option.key === "together" ? 43 : 58,
                    position: "absolute",
                    top: 9.5,
                    width: 30,
                  }}
                />
              </View>
              <View
                style={{
                  alignItems: "center",
                  flexDirection: "row",
                  justifyContent: "center",
                  minHeight: 22,
                  width: "100%",
                }}
              >
                <AppText
                  numberOfLines={1}
                  tone={selected ? "highlight" : "secondary"}
                  variant="caption"
                  style={{
                    fontWeight: selected ? "600" : "500",
                    lineHeight: 19,
                    paddingHorizontal: 18,
                    textAlign: "center",
                  }}
                >
                  {t(option.labelKey)}
                </AppText>
                {selected ? (
                  <View
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    style={{ position: "absolute", right: 2 }}
                  >
                    <Lucide color={colors.highlight} name="check" size={15} />
                  </View>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
