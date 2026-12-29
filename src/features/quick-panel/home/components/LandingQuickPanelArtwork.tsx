import { images } from "@/data/images";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import {
  getLandingArtworkPalette,
  LANDING_ARTWORK_BASE_HEIGHT,
  LANDING_ARTWORK_BASE_WIDTH,
  LANDING_BUTTON_BOX_ROWS,
} from "./landing-artwork-palette";
import { LandingMediaControl, LandingSliderControl } from "./LandingQuickPanelControls";

export { LANDING_ARTWORK_BASE_HEIGHT, LANDING_ARTWORK_BASE_WIDTH };

interface LandingQuickPanelArtworkProps {
  width: number;
}

export function LandingQuickPanelArtwork({ width }: LandingQuickPanelArtworkProps) {
  const { isDark } = useAppTheme();
  const { t } = useTranslation();
  const scale = width / LANDING_ARTWORK_BASE_WIDTH;
  const totalHeight = Math.round(LANDING_ARTWORK_BASE_HEIGHT * scale);
  const gap = 6 * scale;
  const radius = 31 * scale;
  const tileSize = 40 * scale;
  const iconSize = Math.max(12, Math.round(18 * scale));
  const palette = getLandingArtworkPalette(isDark);

  return (
    <View
      accessibilityLabel={t("landing.previewAccessibilityLabel")}
      accessibilityRole="image"
      accessible
      style={{ gap, height: totalHeight, width }}
      testID="landing-preview-artwork"
    >
      <View style={{ borderRadius: radius, height: 124 * scale, overflow: "hidden", width }}>
        <Image
          contentFit="cover"
          source={images.exampleSrc}
          style={{ height: totalHeight, left: 0, position: "absolute", top: 0, width }}
          testID="landing-preview-image"
        />
        <View style={{ backgroundColor: palette.tint, bottom: 0, left: 0, position: "absolute", right: 0, top: 0 }} />
        <View style={{ flex: 1, justifyContent: "space-between", padding: 11 * scale }}>
          {LANDING_BUTTON_BOX_ROWS.map((row, rowIndex) => (
            <View key={rowIndex} style={{ flexDirection: "row", justifyContent: "space-between" }}>
              {row.map((tile) => (
                <View
                  key={tile.icon}
                  style={{
                    alignItems: "center",
                    backgroundColor: tile.active ? palette.activeBg : palette.inactiveBg,
                    borderRadius: tileSize / 2,
                    height: tileSize,
                    justifyContent: "center",
                    width: tileSize,
                  }}
                >
                  <Lucide
                    color={tile.active ? palette.activeIcon : palette.inactiveIcon}
                    name={tile.icon}
                    size={iconSize}
                  />
                </View>
              ))}
            </View>
          ))}
        </View>
      </View>

      <LandingSliderControl
        artworkHeight={totalHeight}
        artworkWidth={width}
        fillRatio={0.586}
        levelIcon="sun"
        offsetY={130 * scale}
        palette={palette}
        radius={radius}
        scale={scale}
        trailingIcon="moon"
      />
      <LandingSliderControl
        artworkHeight={totalHeight}
        artworkWidth={width}
        fillRatio={0.8}
        levelIcon="volume-1"
        offsetY={198 * scale}
        palette={palette}
        radius={radius}
        scale={scale}
        trailingIcon="volume-2"
      />
      <LandingMediaControl
        artworkHeight={totalHeight}
        artworkWidth={width}
        offsetY={266 * scale}
        palette={palette}
        radius={radius}
        scale={scale}
      />
    </View>
  );
}
