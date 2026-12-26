import { useAppTheme } from "@/theme";
import { Switch } from "react-native";

interface ToggleIndicatorProps {
  value: boolean;
}

export function ToggleIndicator({ value }: ToggleIndicatorProps) {
  const { colors } = useAppTheme();
  return (
    <Switch
      accessible={false}
      value={value}
      trackColor={{ false: colors.surfaceActive, true: colors.highlight }}
      thumbColor={value ? colors.onAction : colors.secondary}
    />
  );
}
