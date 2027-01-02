import { images } from "@/data/images";
import { useAppTheme } from "@/theme";
import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type DerivedValue } from "react-native-reanimated";
import type { AdvancedTarget } from "../model/types";

// Illustration only. All offsets share the 304 × 550 master and its 60.5-unit grid.
const panels = [
  ["wifi", 27.5, 12, 2, 1],
  ["bluetooth", 155.5, 12, 2, 1],
  ["box", 31, 79.5, 4, 2],
  ["brightness", 31, 207.5, 4, 1],
  ["volume", 31, 275, 4, 1],
  ["media", 31, 342.5, 4, 1],
  ["large", 27.5, 413.5, 2, 2],
  ["share", 155.5, 410, 2, 1],
  ["data", 155.5, 477.5, 2, 1],
] as const;

// Invert the master's image transform once. The sun and horizon fall in Media.
const photo = { x: -65.34, y: 6.09, width: 430, height: 645.11 };

interface QuickPanelCardProps {
  target: AdvancedTarget;
  size: "center" | "side" | "mini";
  placement?: DerivedValue<{ focus: number; x: number }>;
}

export function QuickPanelCard({ target, size, placement }: QuickPanelCardProps) {
  const { colors, targets, illustration } = useAppTheme();
  const mini = size === "mini";
  const cell = mini ? 6.5 : 26;
  const scale = cell / 60.5;
  const palette = targets[target];
  const frame = useAnimatedStyle(() => {
    const focus = placement?.get().focus ?? 0;
    return {
      width: 104 + 36 * focus,
      height: 208 + 40 * focus,
      borderRadius: 16 + 4 * focus,
    };
  });
  // Scale the entire mask and photo together, keeping the crop fixed.
  const artwork = useAnimatedStyle(() => ({
    transform: [{ scale: (21 + 5 * (placement?.get().focus ?? 0)) / 26 }],
  }));

  return (
    <Animated.View
      testID={`card-${size}-${target}`}
      style={[mini ? { width: 34, height: 62, borderRadius: 5 } : frame, {
        backgroundColor: mini ? colors.canvasEnd : colors.surfaceElevated,
        borderColor: mini ? illustration.cardFrameStroke : colors.borderStrong,
        borderWidth: mini ? 0.75 : 1.25,
        alignItems: "center",
        justifyContent: "center",
      }]}
    >
      <Animated.View testID={`artwork-${size}-${target}`} style={[{ width: 304 * scale, height: 550 * scale }, !mini && artwork]}>
        {panels.map(([id, x, y, columns, rows]) => {
          const control = columns === 4;
          const ink = control ? palette.control : palette.button;
          const active = target === "combined" || target === (control ? "controls" : "buttons");
          const radius = (rows === 2 ? 0.45 : 0.5) * cell;
          const dot = cell * (id === "large" ? 0.8 : 0.58);
          return (
            <View
              key={id}
              testID={`panel-${size}-${target}-${id}`}
              style={{
                position: "absolute", left: x * scale, top: y * scale,
                width: columns * cell, height: rows * cell,
                borderRadius: radius, overflow: "hidden",
                backgroundColor: active && !mini ? colors.surfaceElevated : ink.background,
              }}
            >
              {active && !mini && (
                <Image
                  source={images.exampleSrc}
                  testID={`sunset-${size}-${target}-${id}`}
                  contentFit="fill"
                  style={{
                    position: "absolute", opacity: 0.94,
                    left: (photo.x - x) * scale, top: (photo.y - y) * scale,
                    width: photo.width * scale, height: photo.height * scale,
                  }}
                />
              )}
              {(id === "brightness" || id === "volume") && (
                <View style={{
                  position: "absolute", top: cell * 0.22, left: cell * 0.2,
                  width: cell * 2.85, height: cell * 0.56, borderRadius: cell,
                  backgroundColor: palette.control.track, opacity: 0.72,
                }}>
                  <View style={{
                    height: "100%", width: id === "volume" ? "78%" : "53%",
                    backgroundColor: ink.detail, borderRadius: cell,
                  }} />
                </View>
              )}
              {Array.from({ length: id === "box" ? 8 : 1 }, (_, i) => (
                <View key={i} style={{
                  position: "absolute", borderRadius: dot, width: dot, height: dot,
                  left: cell * (id === "large" ? 1 : id === "brightness" || id === "volume" ? 3.5 : i % 4 + 0.5) - dot / 2,
                  top: cell * (id === "large" ? 1 : Math.floor(i / 4) + 0.5) - dot / 2,
                  backgroundColor: ink.detail, opacity: mini ? 1 : 0.76,
                }} />
              ))}
              <View style={{
                ...StyleSheet.absoluteFill, borderRadius: radius,
                borderColor: ink.stroke, borderWidth: mini ? 0.75 : 1.2 * scale,
              }} />
            </View>
          );
        })}
      </Animated.View>
    </Animated.View>
  );
}
