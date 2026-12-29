import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Image } from "expo-image";
import { View } from "react-native";
import type { GeneratedExport } from "../../model/types";
import { formatExportOrder } from "../../result/result-panel-layout";

interface ExportNumberedTileProps {
  index: number;
  item: GeneratedExport;
  tileSize: number;
}

export function ExportNumberedTile({
  index,
  item,
  tileSize,
}: ExportNumberedTileProps) {
  const { colors, isDark, radii } = useAppTheme();
  const order = formatExportOrder(index);

  return (
    <View
      style={{ alignItems: "center", gap: 8, width: tileSize }}
      testID={`result-tile-${item.id}`}
    >
      <View
        style={{
          backgroundColor: colors.surfaceElevated,
          borderRadius: radii.large,
          elevation: isDark ? 8 : 5,
          height: tileSize,
          shadowColor: isDark ? "#06040D" : "#352219",
          shadowOffset: { height: 10, width: 0 },
          shadowOpacity: isDark ? 0.47 : 0.18,
          shadowRadius: 16,
          width: tileSize,
        }}
      >
        <View
          style={{
            borderRadius: radii.large,
            flex: 1,
            overflow: "hidden",
          }}
        >
          <Image
            key={`${item.id}-${item.previewUri}`}
            cachePolicy="none"
            contentFit="cover"
            source={{ uri: item.previewUri }}
            style={{ height: "100%", width: "100%" }}
          />
          <View
            style={{
              alignItems: "center",
              backgroundColor: `${colors.canvas}E0`,
              borderRadius: radii.full,
              elevation: 3,
              justifyContent: "center",
              left: 10,
              paddingHorizontal: 8,
              paddingVertical: 4,
              position: "absolute",
              shadowColor: isDark ? "#0A0810" : "#251605",
              shadowOffset: { height: 2, width: 0 },
              shadowOpacity: isDark ? 0.5 : 0.3,
              shadowRadius: 6,
              top: 10,
            }}
            testID={`result-order-badge-${order}`}
          >
            <AppText
              style={{ fontWeight: "700", lineHeight: 16 }}
              tabularNums
              tone="highlight"
              variant="caption"
            >
              {order}
            </AppText>
          </View>
        </View>
      </View>
      <AppText
        align="center"
        style={{ fontWeight: "600", width: "100%" }}
        tone="ink"
        variant="caption"
      >
        {item.label}
      </AppText>
    </View>
  );
}
