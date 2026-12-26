import { PairedActionFooter } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { AdvancedGridControls } from "./components/AdvancedGridControls";
import { AdvancedSnapSensitivityControl } from "./components/AdvancedSnapSensitivityControl";
import type { SnapSensitivity } from "../../model/snap-sensitivity";

interface Props {
  canGoBack: boolean;
  columns: number;
  isConfirmPhase: boolean;
  isGridPhase: boolean;
  isNextDisabled: boolean;
  isPanelPhase: boolean;
  onBack: () => void;
  onColumnsChange: (value: number) => void;
  onGridHelpPress: () => void;
  onNext: () => void;
  onRowsChange: (value: number) => void;
  onSave: () => void;
  onSnapSensitivityChange: (value: SnapSensitivity) => void;
  rows: number;
  snapSensitivity: SnapSensitivity;
}

export function AdvancedCalibrationControls({
  canGoBack,
  columns,
  isConfirmPhase,
  isGridPhase,
  isNextDisabled,
  isPanelPhase,
  onBack,
  onColumnsChange,
  onGridHelpPress,
  onNext,
  onRowsChange,
  onSave,
  onSnapSensitivityChange,
  rows,
  snapSensitivity,
}: Props) {
  const { t } = useTranslation();

  return (
    <View style={{ gap: 12 }}>
      {isGridPhase ? (
        <AdvancedGridControls
          columns={columns}
          onColumnsChange={onColumnsChange}
          onGridHelpPress={onGridHelpPress}
          onRowsChange={onRowsChange}
          rows={rows}
        />
      ) : null}
      {isPanelPhase ? (
        <AdvancedSnapSensitivityControl
          onValueChange={onSnapSensitivityChange}
          value={snapSensitivity}
        />
      ) : null}
      <PairedActionFooter
        secondaryAction={{ label: t("advancedCalibration.back"), onPress: onBack, disabled: !canGoBack }}
        primaryAction={{
          label: t(isConfirmPhase ? "common.confirm" : "advancedCalibration.next"),
          disabled: isNextDisabled,
          onPress: isConfirmPhase ? onSave : onNext,
        }}
      />
    </View>
  );
}
