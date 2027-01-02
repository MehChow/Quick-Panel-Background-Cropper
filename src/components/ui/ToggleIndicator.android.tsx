import { NativeSurfaceHost, useAppTheme } from "@/theme";
import { Switch } from "@expo/ui/jetpack-compose";

interface ToggleIndicatorProps {
  value: boolean;
}

export function ToggleIndicator({ value }: ToggleIndicatorProps) {
  const { colors } = useAppTheme();
  // The entire labeled row owns input. Fit the passive Material track into 44 × 26 dp.
  return (
    <NativeSurfaceHost style={{ width: 52, height: 32, marginHorizontal: -4, transform: [{ scale: 0.84 }] }}>
      <Switch
        value={value}
        colors={{
          checkedThumbColor: colors.onAction,
          checkedTrackColor: colors.highlight,
          uncheckedBorderColor: colors.borderStrong,
          uncheckedThumbColor: colors.secondary,
          uncheckedTrackColor: colors.surfaceActive,
        }}
      />
    </NativeSurfaceHost>
  );
}
