import { AppText } from "@/components/ui";
import { images } from "@/data/images";
import { useAppTheme } from "@/theme";
import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import Svg, { Defs, Ellipse, RadialGradient, Stop } from "react-native-svg";

interface Props {
  busy: boolean;
  failed: boolean;
}

export function ScreenshotGuide({ busy, failed }: Props) {
  const { t } = useTranslation();
  const { illustration, isDark } = useAppTheme();
  const { width, height } = useWindowDimensions();
  const size = Math.min(144, 96 + (width - 320) * 48 / 70, Math.max(80, (height - 364) * 144 / 312));
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 20 }}>
      <View style={{ width: size, aspectRatio: 144 / 312 }}>
        <Svg width="122%" height="11%" viewBox="0 0 176 34" style={{ position: "absolute", bottom: "-10%", left: "-11%" }}>
          <Defs>
            <RadialGradient id="shadow">
              <Stop offset="0" stopColor={illustration.cardShadow.slice(0, 7)} stopOpacity={isDark ? 0.55 : 0.18} />
              <Stop offset="1" stopColor={illustration.cardShadow.slice(0, 7)} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse cx={88} cy={17} rx={88} ry={17} fill="url(#shadow)" />
        </Svg>
        <Image source={images.tutorialCorrect} contentFit="contain" style={{ flex: 1, borderRadius: 18 }} />
      </View>
      <View style={{ flex: 1, gap: 8 }}>
        <AppText align="center" variant="action" tone={failed ? "error" : "ink"} style={{ fontWeight: "600" }}>
          {t(busy ? "setup.busy" : failed ? "setup.failed" : "setup.guide")}
        </AppText>
        {failed && <AppText align="center" tone="secondary">{t("setup.retry")}</AppText>}
      </View>
    </View>
  );
}
