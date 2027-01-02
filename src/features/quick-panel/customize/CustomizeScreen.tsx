import { ActionButton, AppText, QuietToolbar, ScreenShell } from "@/components/ui";
import { isImageImportError } from "../image-import/useImageImport";
import { PhotoReplacement } from "./components/PhotoReplacement";
import { useTranslation } from "react-i18next";
import { type Href, useRouter } from "expo-router";
import { useState } from "react";
import { useWindowDimensions, View } from "react-native";
import { CustomizeActions } from "./components/CustomizeActions";
import { CustomizeImagePlacementHelpSheet } from "./components/CustomizeImagePlacementHelpSheet";
import { CustomizePreviewSection } from "./components/CustomizePreviewSection";
import { ExportFailureDialog } from "./components/ExportFailureDialog";
import { ExportProgressOverlay } from "./components/ExportProgressOverlay";
import { ExportSurfaceHost } from "./components/ExportSurfaceHost";
import { ImagePickerCard } from "./components/ImagePickerCard";
import { useButtonCustomizeControls } from "./hooks/useButtonCustomizeControls";
import { useCustomizePreviewImage } from "./hooks/useCustomizePreviewImage";
import { useCustomizeScreen } from "./hooks/useCustomizeScreen";
import { useSequentialExport } from "./hooks/useSequentialExport";
import { markHelpSeen } from "../store/preferences-storage";

export function CustomizeScreen() {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const [identifiers, setIdentifiers] = useState(false);
  const router = useRouter();
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const {
    selectedAdvancedTarget, activePreset, image, transform, setTransform,
    isExporting, exportProgress, exportFailure, clearExportFailure,
    isProcessingImage, errorKey, error, dismissImportError, isPreviewAdjusting,
    setIsPreviewAdjusting, pickImage, resetFit, canReset, goToAdvancedCalibration,
  } = useCustomizeScreen();
  const buttonControls = useButtonCustomizeControls(
    activePreset,
    selectedAdvancedTarget,
  );
  const previewImage = useCustomizePreviewImage(image);
  const sequentialExport = useSequentialExport({
    image,
    isProcessingImage: isProcessingImage || previewImage.isPreparingPreview || isPreviewAdjusting,
    preset: activePreset,
    buttonIdentifierContentMode: buttonControls.buttonIdentifierContentMode,
  });
  const recalibrate = () => {
    goToAdvancedCalibration();
    router.push("/advanced-calibration" as Href);
  };
  const openHelp = () => {
    markHelpSeen("customize-image-placement");
    setIsHelpOpen(true);
  };

  const target = selectedAdvancedTarget ?? "controls";
  const editing = image !== null && !previewImage.isPreparingPreview;
  const busy = isProcessingImage || previewImage.isPreparingPreview;
  const replacementError = image && isImageImportError(errorKey) ? errorKey : null;
  const showingExportOverlay = Boolean(
    isExporting || sequentialExport.isNavigatingToResult,
  );
  const blocked = busy || showingExportOverlay;
  // Keep the final count and its animation callback in the same render.
  const activeProgress = sequentialExport.progress ?? exportProgress ?? {
    completed: 0,
    phase: "capturing" as const,
    total: Math.max(1, activePreset.goodLockOrder.length),
  };

  return (
    <View collapsable={false} style={{ flex: 1 }}>
      <View
        collapsable={false}
        accessibilityElementsHidden={showingExportOverlay}
        importantForAccessibility={showingExportOverlay ? "no-hide-descendants" : "auto"}
        pointerEvents={showingExportOverlay ? "none" : "auto"}
        style={{ flex: 1 }}
        testID="customize-content-shell"
      >
        <ScreenShell
          scrollable={!editing}
          contentStyle={editing ? { paddingVertical: 0 } : undefined}
          onBackPress={() => showingExportOverlay}
          header={
            <View collapsable={false} pointerEvents={blocked ? "none" : "auto"} testID="customize-header-gate">
              <QuietToolbar testID="customize-header" prominentTitle
                backAccessibilityLabel={t("advancedCalibration.back")} onBack={busy && !editing ? undefined : () => router.back()}
                helpAccessibilityLabel={t("customize.imagePlacementHelpButton")}
                helpLabel={width < 370 ? undefined : t("mode.help")} onHelp={busy && !editing ? undefined : openHelp}
                title={t("customize.title")} subtitle={t(`mode.${target}`)} />
            </View>
          }
          footer={editing ? (
            <CustomizeActions
              identifiers={identifiers} isExporting={showingExportOverlay} isProcessingImage={busy || isPreviewAdjusting}
              onExport={sequentialExport.startExport} onPick={pickImage} onReset={resetFit} canReset={canReset}
            />
          ) : busy ? <View style={{ height: 56 }} /> : (
            <ActionButton fullWidth label={t("customize.chooseImage")} onPress={pickImage} />
          )}
        >
          {editing ? (
            <View collapsable={false} style={{ flex: 1 }} testID="customize-middle-area" pointerEvents={blocked ? "none" : "auto"}>
              <CustomizePreviewSection
                identifiers={identifiers} onTabChange={setIdentifiers}
                buttonControls={buttonControls} image={image}
                onAdjustingChange={setIsPreviewAdjusting} onTransformChange={setTransform}
                preset={activePreset} previewUri={previewImage.previewUri} transform={transform}
              />
            </View>
          ) : (
            <ImagePickerCard onRecalibrate={recalibrate}
              stage={image ? "preparingPreview" : isProcessingImage ? "preparingPhoto" : undefined} />
          )}
          {!replacementError && !exportFailure && (error || errorKey) ? (
            <AppText align="center" tone="error" accessibilityRole="alert">
              {error ?? t(errorKey ?? "errors.unableToProcessImage")}
            </AppText>
          ) : null}
        </ScreenShell>
      </View>
      {editing && showingExportOverlay ? (
        <ExportProgressOverlay
          buttonControls={buttonControls} image={image} preset={activePreset}
          onProgressFilled={sequentialExport.onProgressFilled}
          previewUri={previewImage.previewUri} progress={activeProgress} target={target} transform={transform}
        />
      ) : null}
      {editing && !showingExportOverlay ? (
        <>
          <PhotoReplacement busy={isProcessingImage} errorKey={replacementError}
            onKeep={dismissImportError} onRetry={pickImage} />
          <ExportFailureDialog busy={showingExportOverlay} failure={exportFailure}
            onClose={clearExportFailure} onRetry={sequentialExport.startExport} />
        </>
      ) : null}
      {image && sequentialExport.activePanel && sequentialExport.activeToken ? (
        <ExportSurfaceHost
          activePanel={sequentialExport.activePanel}
          activeToken={sequentialExport.activeToken}
          buttonIdentifierAppearance={buttonControls.buttonIdentifierAppearance}
          buttonPanelOpacity={buttonControls.buttonPanelOpacity / 100}
          exportRef={sequentialExport.exportRef}
          identifierPositions={buttonControls.identifierPositions}
          image={image}
          markIdentifierReady={sequentialExport.markIdentifierReady}
          markImageReady={sequentialExport.markImageReady}
          transform={transform}
          buttonIdentifierContentMode={buttonControls.buttonIdentifierContentMode}
        />
      ) : null}
      {isHelpOpen && !showingExportOverlay ? <CustomizeImagePlacementHelpSheet image={image} preset={activePreset}
        previewUri={previewImage.previewUri} transform={transform} onClose={() => setIsHelpOpen(false)} /> : null}
    </View>
  );
}
