import type { QpbcTheme } from "@/theme";
import { List, ListItem, Text as NativeText } from "@expo/ui";
import { PROBE_CATALOG_ITEMS } from "./probe-catalog-data";
import type { ProbeLocale } from "./probe-copy";

interface ProbeSheetCatalogListProps {
  locale: ProbeLocale;
  onSelect: (id: string) => void;
  selectedId: string;
  theme: QpbcTheme;
}

export function ProbeSheetCatalogList({
  locale,
  onSelect,
  selectedId,
  theme,
}: ProbeSheetCatalogListProps) {
  const { colors, typography } = theme;
  const sans = typography.fontFamily.sans;

  return (
    <List testID="probe-sheet-list">
      <List.ForEach data={PROBE_CATALOG_ITEMS} estimatedItemSize={52} keyExtractor={(item) => item.id}>
        {({ item }) => {
          const active = item.id === selectedId;
          return (
            <ListItem
              colors={{
                containerColor: active ? colors.surfaceActive : colors.surfaceElevated,
                contentColor: active ? colors.highlight : colors.ink,
                trailingContentColor: colors.highlight,
              }}
              onPress={() => onSelect(item.id)}
              testID={`probe-sheet-item-${item.id}`}
              trailing={active ? "✓" : undefined}
            >
              <NativeText
                textStyle={{
                  color: active ? colors.highlight : colors.ink,
                  fontFamily: sans,
                  fontSize: 15,
                  fontWeight: active ? "600" : "500",
                }}
              >
                {item.labels[locale]}
              </NativeText>
            </ListItem>
          );
        }}
      </List.ForEach>
    </List>
  );
}
