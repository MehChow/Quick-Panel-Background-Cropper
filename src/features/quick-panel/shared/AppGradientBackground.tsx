import { useAppTheme } from "@/theme";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet } from "react-native";

export function AppGradientBackground() {
  const theme = useAppTheme();

  return (
    <LinearGradient
      colors={[theme.gradient.colors[0], theme.gradient.colors[1]]}
      end={theme.gradient.end}
      start={theme.gradient.start}
      style={StyleSheet.absoluteFill}
    />
  );
}
