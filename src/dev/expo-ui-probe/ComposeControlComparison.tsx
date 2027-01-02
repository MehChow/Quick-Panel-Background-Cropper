import type { QpbcTheme } from "@/theme";
import { Text, View } from "react-native";
import type { ProbeCopy } from "./probe-copy";

interface ComposeControlComparisonProps {
  copy: ProbeCopy;
  onLog: (entry: string) => void;
  theme: QpbcTheme;
}

export function ComposeControlComparison({ theme }: ComposeControlComparisonProps) {
  return (
    <View testID="probe-compose-comparison-fallback">
      <Text style={[theme.typography.caption, { color: theme.colors.muted }]}>
        Jetpack Compose comparison is Android-only.
      </Text>
    </View>
  );
}
