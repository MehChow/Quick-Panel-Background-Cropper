import { ActionButton, AppText, PairedActionFooter, ScreenShell } from "@/components/ui";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { AdvancedTarget } from "../../model/types";
import { PanelAlignmentHelpSheet } from "../../shared/PanelAlignmentHelpSheet";
import { PanelReviewHelpSheet } from "../../shared/PanelReviewHelpSheet";
import { markHelpSeen } from "../../store/storage";
import { validOuterRect } from "../shared/calibration-rect";
import { calibrationStep } from "./advanced-steps";
import { AdvancedCalibrationControls } from "./AdvancedCalibrationControls";
import { AdvancedGridSheet } from "./AdvancedGridSheet";
import type { useCombinedCalibrationScreen } from "./combined/hooks/useCombinedCalibrationScreen";
import { AdvancedCalibrationLeaveDialog } from "./components/AdvancedCalibrationLeaveDialog";
import { AdvancedPanelCanvas } from "./components/AdvancedPanelCanvas";
import { CalibrationHeader } from "./components/CalibrationHeader";
import { OuterCropCanvas } from "./components/OuterCropCanvas";
import { OuterCropHelpSheet } from "./components/OuterCropHelpSheet";
import { ScreenshotGuide } from "./components/ScreenshotGuide";
import type { useAdvancedCalibrationScreen } from "./hooks/useAdvancedCalibrationScreen";

interface Props {
  controller: ReturnType<typeof useAdvancedCalibrationScreen | typeof useCombinedCalibrationScreen>;
  target: AdvancedTarget;
  emptySelection: boolean;
  children: ReactNode;
}

export function CalibrationFlow({ controller: c, target, emptySelection, children }: Props) {
  const { t } = useTranslation();
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isGridHelpOpen, setIsGridHelpOpen] = useState(false);
  const screenshot = c.advancedDraft?.screenshot;
  const rect = c.advancedDraft?.outerRect;
  const step = calibrationStep(target, c.phase, Boolean(screenshot));
  const importing = step === "import";
  const outer = step === "outer";
  const scrollable = importing || step === "controls";
  const aligning = step === "alignment";
  const panelIndex = c.panelItems.findIndex((item) => item.id === c.activePanelId);
  const panel = c.panelItems[panelIndex];
  const error = c.errorKey ? t(c.errorKey) : c.error;
  const inlineSelectionError = (step === "controls" || step === "buttons") && emptySelection;
  const helpId = outer ? "calibration-outer" : aligning ? "advanced-calibration-panel-alignment"
    : c.isConfirmPhase ? "advanced-calibration-panel-review" : null;
  const openHelp = () => {
    if (helpId) markHelpSeen(helpId);
    setIsHelpOpen(true);
  };
  const closeHelp = () => setIsHelpOpen(false);
  const showGridHelp = () => setIsGridHelpOpen(true);
  const blocked = c.isImporting || c.isCropping;
  const footer = importing ? (
    <ActionButton fullWidth label={t("calibration.chooseFromAlbum")} busy={c.isImporting} onPress={c.importScreenshot} />
  ) : outer ? (
    <PairedActionFooter
      secondaryAction={{
        label: t("calibration.reImport"), onPress: c.importScreenshot, disabled: blocked, busy: c.isImporting,
      }}
      primaryAction={{
        label: t("advancedCalibration.next"), onPress: c.goForward, disabled: blocked || !validOuterRect(rect, screenshot),
      }}
    />
  ) : (
    <AdvancedCalibrationControls
      canGoBack={c.canGoBack}
      columns={c.grid.columns}
      isConfirmPhase={c.isConfirmPhase}
      isGridPhase={c.isGridPhase}
      isNextDisabled={emptySelection || (aligning && c.isPanelGesturePending)}
      isPanelPhase={aligning}
      onBack={c.goBack}
      onColumnsChange={c.setColumns}
      onNext={c.goForward}
      onRowsChange={c.setRows}
      onSave={c.saveCalibration}
      onSnapSensitivityChange={c.setSnapSensitivity}
      rows={c.grid.rows}
      snapSensitivity={c.snapSensitivity}
    />
  );

  return (
    <>
      <ScreenShell
        onBackPress={isHelpOpen || isGridHelpOpen ? () => {
          closeHelp();
          setIsGridHelpOpen(false);
          return true;
        } : undefined}
        centerContent={step !== "buttons"}
        scrollable={scrollable}
        contentGap={8}
        contentStyle={
          step === "buttons"
            ? { paddingTop: 16, paddingBottom: 4 }
            : scrollable
              ? undefined
              : { paddingVertical: 0 }
        }
        footer={footer}
        footerTestID="advanced-calibration-footer"
        header={
          <CalibrationHeader
            step={step}
            target={target}
            panel={panel?.label}
            onBack={c.requestLeaveCalibration}
            onHelp={c.isGridPhase ? showGridHelp : helpId ? openHelp : undefined}
          />
        }
      >
        {importing ? (
          <ScreenshotGuide busy={c.isImporting} failed={Boolean(error) && !c.isImporting} />
        ) : outer && screenshot && rect ? (
          <OuterCropCanvas
            key={screenshot.uri} screenshot={screenshot} rect={rect} busy={c.isImporting}
            onBegin={c.beginCrop} onCommit={c.commitCrop}
          />
        ) : step === "controls" || step === "buttons" ? children : screenshot && rect && c.panels ? (
          <AdvancedPanelCanvas
            activePanelId={c.activePanelId}
            grid={c.grid}
            isGridPhase={c.isGridPhase}
            isReview={c.isConfirmPhase}
            panelItems={c.panelItems}
            panels={c.panels}
            screenshot={screenshot}
            snapSensitivity={c.snapSensitivity}
            visiblePanelIds={c.panelItems.slice(0, c.isConfirmPhase ? undefined : panelIndex + 1).map((item) => item.id)}
            outerRect={rect}
            onGestureBegin={c.beginPanelGesture}
            onGestureCommit={c.commitPanelGesture}
          />
        ) : null}
        {aligning && <AppText align="center" variant="caption" tone="muted">
          {t("setup.panelCount", { current: panelIndex + 1, total: c.panelItems.length })}
        </AppText>}
        {!importing && !inlineSelectionError && error && <AppText tone="error">{error}</AppText>}
      </ScreenShell>
      {isHelpOpen && outer && <OuterCropHelpSheet onClose={closeHelp} />}
      {isHelpOpen && aligning && <PanelAlignmentHelpSheet family={panel?.family} onClose={closeHelp} />}
      {isHelpOpen && c.isConfirmPhase && <PanelReviewHelpSheet onClose={closeHelp} />}
      {isGridHelpOpen && c.isGridPhase && <AdvancedGridSheet target={target} onClose={() => setIsGridHelpOpen(false)} />}
      <AdvancedCalibrationLeaveDialog
        onClose={c.closeLeaveDialog} onLeave={c.leaveCalibration} open={c.isLeaveDialogOpen}
      />
    </>
  );
}
