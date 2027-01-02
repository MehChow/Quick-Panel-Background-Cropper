import { NativeSurfaceHost, type QpbcTheme } from "@/theme";
import { List, ListItem, Text as NativeText, TextInput, useNativeState } from "@expo/ui";
import { useState } from "react";
import { Text, View } from "react-native";
import { PROBE_CATALOG_ITEMS, type ProbeCatalogItem } from "./probe-catalog-data";
import type { ProbeCopy, ProbeLocale } from "./probe-copy";

interface ProbeCatalogSectionProps {
  copy: ProbeCopy;
  locale: ProbeLocale;
  onLog: (entry: string) => void;
  theme: QpbcTheme;
}

export function ProbeCatalogSection({ copy, locale, onLog, theme }: ProbeCatalogSectionProps) {
  const { colors, radii, spacing, typography } = theme;
  const filterState = useNativeState("");
  const [filterQuery, setFilterQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>(["wifi", "bluetooth", "shazam"]);

  const query = filterQuery.trim().toLowerCase();
  const filteredItems = query
    ? PROBE_CATALOG_ITEMS.filter((item) => item.labels[locale].toLowerCase().includes(query))
    : PROBE_CATALOG_ITEMS;

  const toggleItem = (item: ProbeCatalogItem) => {
    setSelectedIds((current) => {
      const exists = current.includes(item.id);
      onLog(`catalog:${item.id}:${exists ? "removed" : "selected"}`);
      return exists ? current.filter((id) => id !== item.id) : [...current, item.id];
    });
  };

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderRadius: radii.large,
        borderWidth: 1,
        gap: spacing.compact,
        padding: spacing.md,
      }}
      testID="probe-catalog-section"
    >
      <View style={{ alignItems: "center", flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={[typography.section, { color: colors.ink }]}>
          {`02 · ${copy.catalogTitle}`}
        </Text>
        <Text style={[typography.caption, { color: colors.highlight }]} testID="probe-catalog-selected-count">
          {copy.selectedCount(selectedIds.length)}
        </Text>
      </View>

      <NativeSurfaceHost matchContents={{ vertical: true }} style={{ width: "100%" }}>
        <TextInput
          autoCorrect={false}
          cursorColor={colors.highlight}
          onChangeText={setFilterQuery}
          placeholder={copy.searchPlaceholder}
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          style={{
            backgroundColor: colors.canvas,
            borderColor: colors.border,
            borderRadius: radii.action,
            borderWidth: 1,
            height: 48,
            paddingHorizontal: 14,
            width: "100%",
          }}
          testID="probe-catalog-filter"
          textStyle={{ color: colors.ink, fontFamily: typography.fontFamily.sans, fontSize: 15 }}
          value={filterState}
        />
      </NativeSurfaceHost>

      <View
        style={{
          borderColor: colors.border,
          borderRadius: radii.action,
          borderWidth: 1,
          height: 224,
          overflow: "hidden",
          width: "100%",
        }}
      >
        <NativeSurfaceHost style={{ flex: 1, width: "100%" }}>
          <List testID="probe-catalog-list">
            <List.ForEach data={filteredItems} estimatedItemSize={56} keyExtractor={(item) => item.id}>
              {({ item }) => {
                const selected = selectedIds.includes(item.id);
                return (
                  <ListItem
                    colors={{
                      containerColor: selected ? colors.surfaceActive : colors.surfaceElevated,
                      contentColor: selected ? colors.highlight : colors.ink,
                      leadingContentColor:
                        item.category === "custom" ? colors.chipCustomAccent : colors.highlight,
                      trailingContentColor: colors.highlight,
                    }}
                    leading={item.category === "custom" ? "★" : "•"}
                    onPress={() => toggleItem(item)}
                    testID={`probe-catalog-row-${item.id}`}
                    trailing={selected ? "✓" : undefined}
                  >
                    <NativeText
                      textStyle={{
                        color: selected ? colors.highlight : colors.ink,
                        fontFamily: typography.fontFamily.sans,
                        fontSize: typography.body.fontSize,
                        fontWeight: selected ? "600" : "500",
                      }}
                    >
                      {item.labels[locale]}
                    </NativeText>
                  </ListItem>
                );
              }}
            </List.ForEach>
          </List>
        </NativeSurfaceHost>
      </View>
    </View>
  );
}
