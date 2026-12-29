import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { Pressable, View } from "react-native";
import { getButtonIconName } from "../../../model/button-labels";
import type { ButtonCalibrationItem } from "../../../model/types";

interface Props {
  button: ButtonCalibrationItem;
  displayLabel: string;
  removeLabel: string;
  onRemove: () => void;
}

export function SelectedButtonChip({
  button,
  displayLabel,
  removeLabel,
  onRemove,
}: Props) {
  const { colors, radii, touch } = useAppTheme();
  const isCustom = Boolean(button.customIconId);
  const surfaceColor = isCustom
    ? colors.chipCustomSurface
    : colors.chipBuiltInSurface;
  const pressedColor = isCustom
    ? colors.chipCustomPressed
    : colors.chipBuiltInPressed;
  const borderColor = isCustom
    ? colors.chipCustomBorder
    : colors.chipBuiltInBorder;
  const accentColor = isCustom
    ? colors.chipCustomAccent
    : colors.chipBuiltInAccent;

  return (
    <Pressable
      accessibilityLabel={`${removeLabel} ${displayLabel}`}
      accessibilityRole="button"
      onPress={onRemove}
      style={{
        justifyContent: "center",
        minHeight: touch.minTarget,
        minWidth: touch.minTarget,
      }}
      testID={`selected-button-chip-${button.id}`}
    >
      {({ pressed }) => (
        <View
          style={{
            alignItems: "center",
            backgroundColor: pressed ? pressedColor : surfaceColor,
            borderColor,
            borderRadius: radii.full,
            borderWidth: 1,
            flexDirection: "row",
            gap: 5,
            height: 32,
            paddingHorizontal: 8,
          }}
        >
          <Lucide
            accessible={false}
            color={accentColor}
            name={getButtonIconName(button.label, button.customIconId)}
            size={16}
          />
          <AppText
            numberOfLines={1}
            style={{ lineHeight: 18 }}
            tone="ink"
            variant="micro"
          >
            {displayLabel}
          </AppText>
          <Lucide accessible={false} color={accentColor} name="x" size={13} />
        </View>
      )}
    </Pressable>
  );
}
