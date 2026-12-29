import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import type { AppearanceEditTab } from "../hooks/useButtonAppearanceDraft";

interface ButtonAppearanceModeTabsProps {
  activeTab: AppearanceEditTab;
  onChange: (tab: AppearanceEditTab) => void;
}

const tabs: { key: AppearanceEditTab; labelKey: string }[] = [
  { key: "quick", labelKey: "customize.appearanceTabQuick" },
  { key: "parts", labelKey: "customize.appearanceTabParts" },
];

export function ButtonAppearanceModeTabs({
  activeTab,
  onChange,
}: ButtonAppearanceModeTabsProps) {
  const { t } = useTranslation();
  const { colors, isDark } = useAppTheme();

  return (
    <View
      accessibilityRole="tablist"
      style={{ flexDirection: "row", width: "100%" }}
      testID="appearance-mode-tabs"
    >
      {tabs.map((tab) => {
        const selected = activeTab === tab.key;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(tab.key)}
            testID={`appearance-tab-${tab.key}`}
            style={{
              alignItems: "center",
              flex: 1,
              justifyContent: "center",
              minHeight: 48,
            }}
          >
            <AppText
              numberOfLines={1}
              tone={selected ? (isDark ? "ink" : "highlight") : "secondary"}
              variant="bodyStrong"
              style={{
                fontWeight: selected ? "700" : "500",
                paddingHorizontal: 8,
              }}
            >
              {t(tab.labelKey)}
            </AppText>
            <View
              style={{
                backgroundColor: selected
                  ? colors.highlight
                  : colors.borderStrong,
                borderRadius: 1,
                bottom: 0,
                height: selected ? 2 : 1,
                left: 0,
                position: "absolute",
                right: 0,
              }}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
