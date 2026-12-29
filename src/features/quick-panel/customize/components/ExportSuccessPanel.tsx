import { AppText, ScrollFadeOverlay, useScrollFade } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useTranslation } from "react-i18next";
import type { GeneratedExport } from "../../model/types";
import {
  getResultPanelLayout,
  RESULT_SHADOW_GUTTER,
} from "../../result/result-panel-layout";
import { useReducedMotionEnabled } from "../../shared/useReducedMotionEnabled";
import { ExportNumberedTile } from "./ExportNumberedTile";

interface ExportSuccessPanelProps {
  availableHeight?: number;
  availableWidth?: number;
  exports: GeneratedExport[];
}

export function ExportSuccessPanel({
  availableHeight = 0,
  availableWidth = 0,
  exports,
}: ExportSuccessPanelProps) {
  const { t } = useTranslation();
  const { colors, isDark, radii } = useAppTheme();
  const isReducedMotion = useReducedMotionEnabled();
  const [viewport, setViewport] = useState({ height: 0, width: 0 });
  const scrollFade = useScrollFade(exports.length > 4 ? 1 : 0, isReducedMotion);

  const effectiveWidth =
    viewport.width > 0
      ? Math.max(0, viewport.width - RESULT_SHADOW_GUTTER * 2)
      : availableWidth;
  const effectiveHeight = viewport.height > 0 ? viewport.height : availableHeight;
  const layout = getResultPanelLayout({
    availableHeight: effectiveHeight,
    availableWidth: effectiveWidth,
    itemCount: exports.length,
  });

  return (
    <View style={{ flex: 1, gap: 16, minHeight: 0, width: "100%" }} testID="result-success-panel">
      <View style={{ alignItems: "center", gap: 12, paddingTop: 8, width: "100%" }} testID="result-header">
        <View style={{ alignItems: "center", borderRadius: radii.full, height: 52, justifyContent: "center", width: 52 }}>
          <View
            pointerEvents="none"
            style={{
              backgroundColor: colors.surfaceActive,
              borderRadius: radii.full,
              height: 52,
              opacity: 0.48,
              position: "absolute",
              width: 52,
            }}
          />
          <View
            style={{
              alignItems: "center",
              backgroundColor: colors.surfaceActive,
              borderColor: colors.borderStrong,
              borderRadius: radii.full,
              borderWidth: 1,
              elevation: isDark ? 4 : 2,
              height: 40,
              justifyContent: "center",
              shadowColor: isDark ? "#0A0810" : "#352219",
              shadowOffset: { height: 4, width: 0 },
              shadowOpacity: isDark ? 0.4 : 0.16,
              shadowRadius: 10,
              width: 40,
            }}
            testID="result-completion-emblem"
          >
            <Lucide accessible={false} color={colors.highlight} name="check" size={20} />
          </View>
        </View>
        <AppText align="center" style={{ letterSpacing: -0.35 }} tone="ink" variant="title">
          {t("export.successTitle")}
        </AppText>
      </View>

      <View
        onLayout={(event) => {
          const { height, width } = event.nativeEvent.layout;
          setViewport({ height, width });
        }}
        style={{
          flex: 1,
          marginHorizontal: -RESULT_SHADOW_GUTTER,
          minHeight: 0,
          overflow: "hidden",
          position: "relative",
        }}
        testID="result-tile-viewport"
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            paddingBottom: 16,
            paddingHorizontal: RESULT_SHADOW_GUTTER,
            paddingTop: 8,
          }}
          nestedScrollEnabled
          onContentSizeChange={scrollFade.onContentSizeChange}
          onLayout={scrollFade.onLayout}
          onScroll={scrollFade.onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          testID="result-tile-scroll"
        >
          <View
            style={{
              columnGap: layout.columnGap,
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: layout.columns === 1 ? "center" : "flex-start",
              rowGap: layout.rowGap,
              width: "100%",
            }}
            testID="result-tile-grid"
          >
            {exports.map((item, index) => (
              <ExportNumberedTile
                key={item.id}
                index={index}
                item={item}
                tileSize={layout.tileSize}
              />
            ))}
          </View>
        </ScrollView>
        <ScrollFadeOverlay
          color={isDark ? "#21192C" : colors.canvasEnd}
          height={80}
          opacity={scrollFade.opacity}
          testID="result-scroll-fade"
        />
      </View>
    </View>
  );
}
