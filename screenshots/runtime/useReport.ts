import { exportHarnessStats } from "./exports";
import { photoAttempts, setupAttempts } from "./picker";
import { useEffect } from "react";
import { AppState, Keyboard, PixelRatio } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuickPanelStore } from "@/features/quick-panel/store/quick-panel-store";
import { useAppColorScheme } from "@/theme";
import i18n from "../../i18next/i18next";
import { request, unapplied } from "./setup";

export const endpoint = "http://127.0.0.1:8174";
export async function report(data: object) {
  await fetch(endpoint + "/state",{method:"POST",body:JSON.stringify(data)}).catch(() => undefined);
}

export function useReport(pathname: string) {
  const {top,bottom} = useSafeAreaInsets();
  const colorScheme = useAppColorScheme();
  useEffect(() => {
    const {scene,token} = request();
    const mounted = Date.now();
    const timer = setInterval(() => {
      if (AppState.currentState !== "active") return;
      const {step,transform,exports,lastExportedAdvancedTarget,selectedAdvancedTarget,activePreset,image,isExporting} = useQuickPanelStore.getState();
      const state = useQuickPanelStore.getState();
      const draft = state.advancedDraft ?? state.advancedButtonsDraft ?? state.advancedCombinedDraft;
      const buttonDraft = state.advancedButtonsDraft ?? state.advancedCombinedDraft;
      void report({
        ...(draft?.outerRect && {
          crop: draft.outerRect,
          enabledControls: state.advancedDraft?.enabledPanels ?? state.advancedCombinedDraft?.enabledControls,
          ...(buttonDraft && {
            selectedButtons: buttonDraft.buttons.map((item) => ({
              id: item.id,
              label: item.label,
              customIconId: item.customIconId,
            })),
          }),
        }),
        ...(scene.journey && {
          attempts: setupAttempts(), photos: photoAttempts(), imageWidth: image?.width, imageHeight: image?.height, busy: state.isProcessingImage,
          savedCrop: activePreset.customizationArea,
          exportStats: exportHarnessStats(),
        }),
        token, id:scene.id, locale:i18n.resolvedLanguage, colorScheme, pathname, step, isExporting,
        exportProgress: state.exportProgress, exportFailure: state.exportFailure,
        lastExportedAdvancedTarget, selectedAdvancedTarget, transform:image ? transform : null, order:activePreset.goodLockOrder,
        exports:exports.map(item=>item.id), unapplied:unapplied(), elapsed:Date.now()-mounted,
        keyboard:Keyboard.isVisible(), keyboardHeight:Math.round((Keyboard.metrics()?.height ?? 0)*PixelRatio.get()),
        top:Math.round(top*PixelRatio.get()),bottom:Math.round(bottom*PixelRatio.get()),
      });
    },250);
    return () => clearInterval(timer);
  },[pathname,top,bottom,colorScheme]);
}
