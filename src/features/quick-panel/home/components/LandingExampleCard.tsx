import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import Svg, { Defs, Ellipse, RadialGradient, Stop } from "react-native-svg";
import {
  LANDING_ARTWORK_BASE_HEIGHT,
  LANDING_ARTWORK_BASE_WIDTH,
  LandingQuickPanelArtwork,
} from "./LandingQuickPanelArtwork";

interface LandingExampleCardProps {
  artworkWidth: number;
}

export function LandingExampleCard({ artworkWidth }: LandingExampleCardProps) {
  const { isDark, spacing } = useAppTheme();
  const { t } = useTranslation();
  const artworkHeight = Math.round(
    artworkWidth * (LANDING_ARTWORK_BASE_HEIGHT / LANDING_ARTWORK_BASE_WIDTH),
  );
  const glowWidth = Math.round(artworkWidth * 1.52);
  const glowHeight = Math.round(artworkHeight * 1.48);

  return (
    <View
      style={{
        alignItems: "center",
        gap: spacing.comfortable,
        justifyContent: "center",
        position: "relative",
        width: "100%",
      }}
      testID="landing-example-card"
    >
      <View
        pointerEvents="none"
        style={{
          alignItems: "center",
          bottom: -Math.round(artworkHeight * 0.24),
          justifyContent: "center",
          left: 0,
          position: "absolute",
          right: 0,
          top: -Math.round(artworkHeight * 0.24),
        }}
      >
        <Svg height={glowHeight} viewBox="0 0 378 544" width={glowWidth}>
          <Defs>
            <RadialGradient cx="50%" cy="50%" id="landingGlow" r="50%">
              <Stop
                offset="0%"
                stopColor={isDark ? "#503469" : "#F9AD48"}
                stopOpacity={isDark ? 0.47 : 0.22}
              />
              <Stop
                offset="59%"
                stopColor={isDark ? "#3D2754" : "#FFB553"}
                stopOpacity={isDark ? 0.23 : 0.11}
              />
              <Stop
                offset="100%"
                stopColor={isDark ? "#21172D" : "#FFC77A"}
                stopOpacity={0}
              />
            </RadialGradient>
          </Defs>
          <Ellipse cx="189" cy="272" fill="url(#landingGlow)" rx="189" ry="272" />
        </Svg>
      </View>

      <LandingQuickPanelArtwork width={artworkWidth} />

      <AppText
        align="center"
        testID="landing-preview-caption"
        tone="highlight"
        variant="caption"
      >
        {t("landing.previewCaption")}
      </AppText>
    </View>
  );
}
