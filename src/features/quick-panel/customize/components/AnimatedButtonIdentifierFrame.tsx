import type { PropsWithChildren } from "react";
import { View, type ViewStyle } from "react-native";

interface AnimatedButtonIdentifierFrameProps extends PropsWithChildren {
  baseStyle: ViewStyle;
  hidden: boolean;
}

export function AnimatedButtonIdentifierFrame({
  baseStyle,
  children,
  hidden,
}: AnimatedButtonIdentifierFrameProps) {
  return (
    <View
      pointerEvents="none"
      style={[baseStyle, { opacity: hidden ? 0 : 1 }]}
      testID="button-identifier-overlay"
    >
      {children}
    </View>
  );
}
