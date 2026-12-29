import { images } from "@/data/images";
import { Lucide, type LucideIconName } from "@react-native-vector-icons/lucide";
import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import Svg, { Polygon } from "react-native-svg";
import type { LandingArtworkPalette } from "./landing-artwork-palette";

interface LandingSliderControlProps {
  artworkHeight: number;
  artworkWidth: number;
  fillRatio: number;
  levelIcon: LucideIconName;
  offsetY: number;
  palette: LandingArtworkPalette;
  radius: number;
  scale: number;
  trailingIcon: LucideIconName;
}

export function LandingSliderControl({
  artworkHeight,
  artworkWidth,
  fillRatio,
  levelIcon,
  offsetY,
  palette,
  radius,
  scale,
  trailingIcon,
}: LandingSliderControlProps) {
  const height = 62 * scale;
  const trackHeight = 34.5 * scale;
  const trackWidth = 181.5 * scale;
  const iconSize = Math.max(12, Math.round(18 * scale));

  return (
    <View style={{ borderRadius: radius, height, overflow: "hidden", width: artworkWidth }}>
      <Image
        contentFit="cover"
        source={images.exampleSrc}
        style={{ height: artworkHeight, left: 0, position: "absolute", top: -offsetY, width: artworkWidth }}
      />
      <View style={{ backgroundColor: palette.tint, bottom: 0, left: 0, position: "absolute", right: 0, top: 0 }} />
      <View style={{ alignItems: "center", flex: 1, flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 10 * scale }}>
        <View style={{ backgroundColor: palette.track, borderRadius: trackHeight / 2, height: trackHeight, overflow: "hidden", width: trackWidth }}>
          <View style={{ alignItems: "flex-start", backgroundColor: palette.level, borderRadius: trackHeight / 2, height: "100%", justifyContent: "center", paddingLeft: 10 * scale, width: trackWidth * fillRatio }}>
            <Lucide color={palette.activeIcon} name={levelIcon} size={iconSize} />
          </View>
        </View>
        <View style={{ alignItems: "center", backgroundColor: palette.trailingDisc, borderRadius: trackHeight / 2, height: trackHeight, justifyContent: "center", width: trackHeight }}>
          <Lucide color={palette.activeIcon} name={trailingIcon} size={iconSize} />
        </View>
      </View>
    </View>
  );
}

interface LandingMediaControlProps {
  artworkHeight: number;
  artworkWidth: number;
  offsetY: number;
  palette: LandingArtworkPalette;
  radius: number;
  scale: number;
}

export function LandingMediaControl({
  artworkHeight,
  artworkWidth,
  offsetY,
  palette,
  radius,
  scale,
}: LandingMediaControlProps) {
  const { t } = useTranslation();
  const labelStyle = {
    color: palette.mediaInk,
    flexShrink: 1,
    fontFamily: "Inter",
    fontSize: Math.max(9.5, 11.5 * scale),
    fontWeight: "600" as const,
    lineHeight: Math.max(13, 15 * scale),
  };

  return (
    <View style={{ borderRadius: radius, height: 62 * scale, overflow: "hidden", width: artworkWidth }}>
      <Image
        contentFit="cover"
        source={images.exampleSrc}
        style={{ height: artworkHeight, left: 0, position: "absolute", top: -offsetY, width: artworkWidth }}
      />
      <View style={{ backgroundColor: palette.tint, bottom: 0, left: 0, position: "absolute", right: 0, top: 0 }} />
      <View style={{ alignItems: "center", flex: 1, flexDirection: "row", gap: 6 * scale, justifyContent: "space-between", paddingHorizontal: 16 * scale }}>
        <View style={{ alignItems: "center", flex: 1, flexDirection: "row", gap: 6 * scale }}>
          <Svg height={16 * scale} viewBox="0 0 18 18" width={16 * scale}>
            <Polygon fill={palette.playFill} points="3,2 16,9 3,16" />
          </Svg>
          <Text adjustsFontSizeToFit minimumFontScale={0.75} numberOfLines={1} style={labelStyle}>
            {t("landing.previewPlayLastSong")}
          </Text>
        </View>
        <Text adjustsFontSizeToFit minimumFontScale={0.75} numberOfLines={1} style={[labelStyle, { textAlign: "right" }]}>
          {t("landing.previewMediaOutput")}
        </Text>
      </View>
    </View>
  );
}
