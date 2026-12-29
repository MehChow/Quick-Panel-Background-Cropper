import type { SharedValue } from "react-native-reanimated";

export interface AnimatedButtonIdentifierAppearance {
  circleColor: SharedValue<string>;
  circleOpacity: SharedValue<number>;
  iconColor: SharedValue<string>;
  iconOpacity: SharedValue<number>;
  labelColor: SharedValue<string>;
  labelOpacity: SharedValue<number>;
}
