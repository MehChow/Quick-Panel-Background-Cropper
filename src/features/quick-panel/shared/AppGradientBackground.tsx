import { darkTheme, lightTheme, useThemeTransitionProgress } from "@/theme";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";

export function AppGradientBackground() {
  const themeProgress = useThemeTransitionProgress();
  const darkLayerStyle = useAnimatedStyle(() => ({
    opacity: themeProgress.value,
  }));

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      testID="app-gradient-background"
    >
      <LinearGradient
        colors={[lightTheme.gradient.colors[0], lightTheme.gradient.colors[1]]}
        end={lightTheme.gradient.end}
        start={lightTheme.gradient.start}
        style={StyleSheet.absoluteFill}
        testID="app-gradient-light"
      />
      <Animated.View
        style={[StyleSheet.absoluteFill, darkLayerStyle]}
        testID="app-gradient-dark-layer"
      >
        <LinearGradient
          colors={[darkTheme.gradient.colors[0], darkTheme.gradient.colors[1]]}
          end={darkTheme.gradient.end}
          start={darkTheme.gradient.start}
          style={StyleSheet.absoluteFill}
          testID="app-gradient-dark"
        />
      </Animated.View>
    </View>
  );
}
