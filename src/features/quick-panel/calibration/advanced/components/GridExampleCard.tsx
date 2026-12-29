import { AppText } from "@/components/ui";
import { images } from "@/data/images";
import { darkTheme, useAppTheme } from "@/theme";
import { Image } from "expo-image";
import { View } from "react-native";

export const GRID_EXAMPLE_IMAGE = { width: 1080, height: 2340 };
export const GRID_EXAMPLE_CROP = { x: 46, y: 340, width: 988, height: 1833 };

const BADGE_SIZE = 18;
const GUIDE_THICKNESS = 1.7;

export interface GridExampleCardProps {
  axis: "columns" | "rows";
  caption: string;
  count: number;
  cropHeight: number;
  cropWidth: number;
  diagramHeight: number;
  guideColor: string;
  heading: string;
  headingColor: string;
  scale: number;
}

export function GridExampleCard({
  axis,
  caption,
  count,
  cropHeight,
  cropWidth,
  diagramHeight,
  guideColor,
  heading,
  headingColor,
  scale,
}: GridExampleCardProps) {
  const { colors, radii } = useAppTheme();
  const isColumns = axis === "columns";
  const cropTop = 12;
  const containerWidth = isColumns ? cropWidth : cropWidth + 10;
  const cropLeft = isColumns ? 0 : 10;

  return (
    <View
      style={{
        alignItems: "center",
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.border,
        borderRadius: radii.action,
        borderWidth: 1,
        flex: 1,
        gap: 8,
        padding: 12,
      }}
      testID={`grid-help-card-${axis}`}
    >
      <AppText align="center" style={{ color: headingColor, lineHeight: 24 }} variant="bodyStrong">
        {heading}
      </AppText>
      <View style={{ height: diagramHeight, position: "relative", width: containerWidth }}>
        <View
          style={{
            borderColor: darkTheme.colors.borderStrong,
            borderRadius: radii.small,
            borderWidth: 1,
            height: cropHeight,
            left: cropLeft,
            overflow: "hidden",
            position: "absolute",
            top: cropTop,
            width: cropWidth,
          }}
        >
          <Image
            accessible={false}
            contentFit="fill"
            source={images.tutorialCorrect}
            style={{
              height: GRID_EXAMPLE_IMAGE.height * scale,
              left: -GRID_EXAMPLE_CROP.x * scale,
              position: "absolute",
              top: -GRID_EXAMPLE_CROP.y * scale,
              width: GRID_EXAMPLE_IMAGE.width * scale,
            }}
          />
        </View>
        {Array.from({ length: count }, (_, index) => {
          const ratio = (index + 0.5) / count;
          const lineStyle = isColumns
            ? {
                height: cropHeight,
                left: cropLeft + cropWidth * ratio - GUIDE_THICKNESS / 2,
                top: cropTop,
                width: GUIDE_THICKNESS,
              }
            : {
                height: GUIDE_THICKNESS,
                left: cropLeft,
                top: cropTop + cropHeight * ratio - GUIDE_THICKNESS / 2,
                width: cropWidth,
              };
          const badgeStyle = isColumns
            ? { left: cropLeft + cropWidth * ratio - BADGE_SIZE / 2, top: cropTop - BADGE_SIZE / 2 }
            : { left: cropLeft - BADGE_SIZE / 2, top: cropTop + cropHeight * ratio - BADGE_SIZE / 2 };

          return (
            <View key={index} pointerEvents="none" style={{ inset: 0, position: "absolute" }}>
              <View
                style={{
                  ...lineStyle,
                  backgroundColor: guideColor,
                  borderRadius: 1,
                  opacity: 0.88,
                  position: "absolute",
                }}
              />
              <View
                style={{
                  ...badgeStyle,
                  alignItems: "center",
                  backgroundColor: guideColor,
                  borderRadius: BADGE_SIZE / 2,
                  height: BADGE_SIZE,
                  justifyContent: "center",
                  position: "absolute",
                  width: BADGE_SIZE,
                }}
              >
                <AppText
                  style={{ color: darkTheme.colors.canvas, fontSize: 12, fontWeight: "700", lineHeight: 16 }}
                >
                  {String(index + 1)}
                </AppText>
              </View>
            </View>
          );
        })}
      </View>
      <AppText align="center" style={{ lineHeight: 17 }} tone="secondary" variant="caption">
        {caption}
      </AppText>
    </View>
  );
}
