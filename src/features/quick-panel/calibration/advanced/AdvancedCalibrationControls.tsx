import { InlineNotice, PairedActionFooter } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type { SnapSensitivity } from "../../model/snap-sensitivity";
import { AdvancedGridControls } from "./components/AdvancedGridControls";
import { AdvancedSnapSensitivityControl } from "./components/AdvancedSnapSensitivityControl";

interface Props {
  canGoBack: boolean;
  columns: number;
  errorNotice?: string | null;
  fixPanelLabel?: string | null;
  isConfirmPhase: boolean;
  isGridPhase: boolean;
  isNextDisabled: boolean;
  isPanelPhase: boolean;
  onBack: () => void;
  onColumnsChange: (value: number) => void;
  onFixPanel?: () => void;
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
  errorNotice,
  fixPanelLabel,
  isConfirmPhase,
  isGridPhase,
  isNextDisabled,
  isPanelPhase,
  onBack,
  onColumnsChange,
  onFixPanel,
  onNext,
  onRowsChange,
  onSave,
  onSnapSensitivityChange,
  rows,
  snapSensitivity,
}: Props) {
  const { t } = useTranslation();
  const showFixAction = Boolean(isConfirmPhase && fixPanelLabel && onFixPanel);

  return (
    <View style={{ gap: isGridPhase ? 16 : errorNotice ? 8 : 10 }}>
      {errorNotice ? (
        <InlineNotice
          message={errorNotice}
          testID="calibration-validation-notice"
          tone="error"
        />
      ) : null}
      {isGridPhase ? (
        <AdvancedGridControls
          columns={columns}
          onColumnsChange={onColumnsChange}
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
        primaryAction={
          showFixAction && fixPanelLabel && onFixPanel
            ? {
                label: fixPanelLabel,
                onPress: onFixPanel,
                testID: "calibration-fix-panel-action",
              }
            : {
                label: t(isConfirmPhase ? "common.confirm" : "advancedCalibration.next"),
                disabled: isNextDisabled,
                onPress: isConfirmPhase ? onSave : onNext,
              }
        }
        primaryFlex={showFixAction ? 1.65 : 1}
        secondaryAction={{
          label: t("advancedCalibration.back"),
          onPress: onBack,
          disabled: !canGoBack,
        }}
        secondaryFlex={1}
      />
    </View>
  );
}
