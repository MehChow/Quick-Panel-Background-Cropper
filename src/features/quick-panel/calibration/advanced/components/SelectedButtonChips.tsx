import { useAppTheme } from "@/theme";
import { ScrollView } from "react-native";
import {
  getButtonDisplayLabel,
  type ButtonLabelTranslator,
} from "../../../model/button-labels";
import type { ButtonCalibrationItem } from "../../../model/types";
import { SelectedButtonChip } from "./SelectedButtonChip";

interface Props {
  buttons: ButtonCalibrationItem[];
  keyboardVisible: boolean;
  removeLabel: string;
  translateLabel: ButtonLabelTranslator;
  onRemove: (label: string) => void;
}

export function SelectedButtonChips({
  buttons,
  keyboardVisible,
  removeLabel,
  translateLabel,
  onRemove,
}: Props) {
  const { spacing } = useAppTheme();

  return (
    <ScrollView
      contentContainerStyle={{
        columnGap: spacing.sm,
        flexDirection: "row",
        flexWrap: "wrap",
        rowGap: spacing.sm,
      }}
      keyboardShouldPersistTaps="handled"
      nestedScrollEnabled
      showsVerticalScrollIndicator={false}
      style={{
        flexGrow: 0,
        flexShrink: 0,
        maxHeight: keyboardVisible ? undefined : 112,
      }}
      testID="selected-buttons-wrap"
    >
      {buttons.map((button) => (
        <SelectedButtonChip
          key={button.id}
          button={button}
          displayLabel={getButtonDisplayLabel(button.label, translateLabel)}
          onRemove={() => onRemove(button.label)}
          removeLabel={removeLabel}
        />
      ))}
    </ScrollView>
  );
}
