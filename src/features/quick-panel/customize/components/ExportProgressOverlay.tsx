import { AppText, ProgressFill, ScreenShell } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { ExportProgress } from "../../model/export-status";
import type {
  AdvancedTarget,
  ImageTransform,
  PickedImage,
  QuickPanelPreset,
} from "../../model/types";
import { AppGradientBackground } from "../../shared/AppGradientBackground";
import { useReducedMotionEnabled } from "../../shared/useReducedMotionEnabled";
import type { ButtonCustomizeControlState } from "../hooks/useButtonCustomizeControls";
import { StaticQuickPanelPreview } from "./StaticQuickPanelPreview";

interface ExportProgressOverlayProps {
  buttonControls: ButtonCustomizeControlState;
  image: PickedImage;
  onProgressFilled?: () => void;
  preset: QuickPanelPreset;
  previewUri: string;
  progress: ExportProgress;
  target: AdvancedTarget;
  transform: ImageTransform;
}

export function ExportProgressOverlay({
  buttonControls,
  image,
  onProgressFilled,
  preset,
  previewUri,
  progress,
  target,
  transform,
}: ExportProgressOverlayProps) {
  const { t } = useTranslation();
  const { colors, radii } = useAppTheme();
  const reducedMotion = useReducedMotionEnabled();
  const [previewSlotHeight, setPreviewSlotHeight] = useState(0);

  const total = Math.max(1, progress.total);
  const completed = progress.phase === "saving"
    ? total
    : Math.max(0, Math.min(total, progress.completed));
  const phaseLabel = t("export.creatingImages");
  const countLabel = t("export.progressCount", { completed, total });

  return (
    <View collapsable={false} style={StyleSheet.absoluteFill} testID="export-progress-overlay">
      <AppGradientBackground />
      <ScreenShell
        avoidKeyboard={false}
        contentStyle={{ paddingVertical: 0 }}
        onBackPress={() => true}
        scrollable={false}
        header={
          <View style={{ alignItems: "center", gap: 6, paddingVertical: 6 }}>
            <AppText align="center" testID="export-progress-title" tone="ink" variant="subhead">
              {t("export.progressTitle")}
            </AppText>
            <AppText
              align="center"
              style={{ fontWeight: "500" }}
              testID="export-progress-target"
              tone="secondary"
              variant="body"
            >
              {t(`mode.${target}`)}
            </AppText>
          </View>
        }
        footer={
          <View style={{ paddingBottom: 12, paddingTop: 12 }}>
            <View
              style={{
                alignItems: "center",
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 8,
                justifyContent: "space-between",
              }}
            >
              <AppText
                style={{ flexShrink: 1, fontWeight: "600" }}
                testID="export-progress-phase"
                tone="ink"
                variant="action"
              >
                {phaseLabel}
              </AppText>
              <AppText
                align="right"
                style={{ fontWeight: "700" }}
                tabularNums
                testID="export-progress-count"
                tone="highlight"
                variant="action"
              >
                {countLabel}
              </AppText>
            </View>
            <View
              accessibilityLabel={`${phaseLabel}, ${countLabel}`}
              accessibilityLiveRegion="polite"
              accessibilityRole="progressbar"
              accessibilityValue={{ max: total, min: 0, now: completed }}
              style={{
                backgroundColor: colors.borderStrong,
                borderRadius: radii.full,
                height: 8,
                marginTop: 22,
                overflow: "hidden",
                width: "100%",
              }}
              testID="export-progress-track"
            >
              <ProgressFill
                fraction={completed / total}
                onFilled={onProgressFilled}
                reducedMotion={reducedMotion}
                rounded
                testID="export-progress-fill"
              />
            </View>
            <AppText
              align="center"
              style={{ fontWeight: "500", marginTop: 32 }}
              testID="export-progress-note"
              tone="secondary"
              variant="body"
            >
              {t("export.keepAppOpen")}
            </AppText>
          </View>
        }
      >
        <View
          onLayout={(event) => setPreviewSlotHeight(event.nativeEvent.layout.height)}
          style={{ alignItems: "center", flex: 1, justifyContent: "center", paddingVertical: 16 }}
        >
          <StaticQuickPanelPreview
            buttonIdentifierAppearance={buttonControls.buttonIdentifierAppearance}
            buttonIdentifierContentMode={buttonControls.buttonIdentifierContentMode}
            buttonPanelOpacity={buttonControls.buttonPanelOpacity / 100}
            identifierPositions={buttonControls.identifierPositions}
            image={image}
            maxHeight={previewSlotHeight ? Math.max(120, previewSlotHeight - 24) : undefined}
            onAdjustingChange={() => undefined}
            onTransformChange={() => undefined}
            preset={preset}
            previewUri={previewUri}
            transform={transform}
          />
        </View>
      </ScreenShell>
    </View>
  );
}
