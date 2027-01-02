import { defaultButtonCustomizeSettings } from "@/features/quick-panel/model/button-customize-settings";
import { createInitialQuickPanelStateData } from "@/features/quick-panel/store/quick-panel-defaults";
import { useQuickPanelStore as store } from "@/features/quick-panel/store/quick-panel-store";
import {
  helpEntryIds, markHelpSeen, saveButtonCustomizeSettings,
  saveCombinedButtonImageIntensity, saveSnapSensitivity,
} from "@/features/quick-panel/store/preferences-storage";
import i18n from "../../i18next/i18next";
import { type Locale, type Scenario } from "../inventory";
import { resetExportHarness } from "./exports";
import { layout, placement } from "./geometry";
import { resetPreferences } from "./memory";
import { fixtures, resetSetupPicker } from "./picker";

export interface Request {
  token: string;
  scene: Scenario;
  locale: Locale;
}
let current: Request;
let unsubscribe: (() => void) | undefined;
export const request = () => current;
const applied = new Set<string>();
let seeds: Record<string,unknown> = {};
export function unapplied() { return Object.keys(seeds).filter(key => !applied.has(key)); }
Object.assign(globalThis, {
  __qpbcInitial(key: string, fallback: unknown) {
    if (!Object.hasOwn(seeds,key)) return fallback;
    applied.add(key);
    return seeds[key];
  },
});

export async function setup(job: Request) {
  unsubscribe?.();
  current = job;
  const {scene,locale} = job;
  await i18n.changeLanguage(locale);
  const inputs = await fixtures();
  const {screenshot} = inputs;
  const image = scene.contrast ? inputs.contrast : inputs.image;
  resetPreferences();
  resetSetupPicker(scene.journey === "saved");
  resetExportHarness(scene.journey === "new");
  helpEntryIds.forEach(markHelpSeen);
  saveSnapSensitivity(scene.snap ?? "balanced");
  const settings = {...defaultButtonCustomizeSettings,...scene.settings};
  saveButtonCustomizeSettings(settings);
  saveCombinedButtonImageIntensity(settings.buttonPanelOpacity);
  applied.clear();
  seeds = {...scene.seeds};
  if (seeds.hexError === "invalid") seeds.hexError = i18n.t("customize.appearanceHexInvalid");
  store.setState(createInitialQuickPanelStateData());
  const state = store.getState();
  if (scene.flow === "shared") {
    if (scene.target) {
      const target = scene.target;
      if (scene.saved) {
        const {outerRect,grid,panels,enabled,buttons} = layout({...scene,flow:target}, screenshot);
        const common = {outerRect,grid,screenshotWidth:screenshot.width,screenshotHeight:screenshot.height};
        const controls = {controlPanels:panels,enabledControls:enabled};
        store.setState({
          advancedCalibration: target === "controls" ? {...common,panels,enabledPanels:enabled} : null,
          advancedButtonsCalibration: target === "buttons" ? {...common,buttons} : null,
          advancedCombinedCalibration: target === "combined" ? {...common,...controls,buttons} : null,
        });
      }
      store.setState({lastExportedAdvancedTarget:target});
    }
    return;
  }
  const {flow} = scene;
  const {outerRect, grid, panels, buttons, enabled} = layout(scene,screenshot);
  const customize = scene.route === "/customize";
  if (scene.journey === "new") {
    // Replace manual dragging with the measured rectangles. Selection, validation,
    // Next, save, import and sequential export still go through the app's handlers.
    unsubscribe = store.subscribe((next, prev) => {
      const draft = next.calibrationDraft;
      const prevDraft = prev.calibrationDraft;
      if (draft?.screenshot) {
        if (draft.target === "controls" && !prevDraft?.screenshot) {
          store.setState({
            calibrationDraft: { ...draft, outerRect, controlPanels: panels },
          });
        } else if (
          draft.target === "buttons" &&
          (!prevDraft?.screenshot ||
            (prevDraft.target === "buttons" &&
              draft.buttons.length !== prevDraft.buttons.length))
        ) {
          store.setState({
            calibrationDraft: {
              ...draft,
              outerRect,
              buttons: draft.buttons.map((item, index) => ({
                ...item,
                rect: buttons[index]?.rect ?? item.rect,
              })),
            },
          });
        } else if (
          draft.target === "combined" &&
          (!prevDraft?.screenshot ||
            (prevDraft.target === "combined" &&
              draft.buttons.length !== prevDraft.buttons.length))
        ) {
          store.setState({
            calibrationDraft: {
              ...draft,
              outerRect,
              controlPanels: panels,
              buttons: draft.buttons.map((item, index) => ({
                ...item,
                rect: buttons[index]?.rect ?? item.rect,
              })),
            },
          });
        }
      }
      if (next.image && !prev.image) {
        state.setTransform(placement(flow, next.image, next.activePreset));
      }
    });
    return;
  }
  state.selectAdvancedTarget(flow);
  if (scene.phase || customize || scene.journey === "saved") {
    if (!customize && !scene.journey) Object.assign(seeds, { phase: scene.phase, grid });
    if (flow === "combined") {
      store.setState({
        calibrationDraft: {
          target: "combined",
          screenshot,
          outerRect,
          controlPanels: panels,
          enabledControls: enabled,
          buttons,
        },
      });
    } else if (flow === "buttons") {
      store.setState({
        calibrationDraft: {
          target: "buttons",
          screenshot,
          outerRect,
          buttons,
        },
      });
    } else {
      store.setState({
        calibrationDraft: {
          target: "controls",
          screenshot,
          outerRect,
          controlPanels: panels,
          enabledControls: enabled,
        },
      });
    }
  }
  if (customize || scene.journey === "saved") {
    const valid = state.acceptCalibration(grid);
    if (!valid) throw new Error("Invalid calibration for " + scene.id);
    if (scene.journey) {
      state.goToLanding();
      store.setState({lastExportedAdvancedTarget: flow});
      return;
    }
    if (scene.image) {
      state.setImage(image);
      const {activePreset} = store.getState();
      if (scene.image === "positioned") state.setTransform(placement(flow,image,activePreset));
      if (scene.shape === "unavailable") {
        const panels = Object.fromEntries(Object.entries(activePreset.panels)
          .map(([id,panel]) => [id,{...panel,buttonIdentifier:undefined}]));
        store.setState({activePreset:{...activePreset,panels}});
      }
    }
  }
  const orderTotal = Math.max(1, store.getState().activePreset.goodLockOrder.length);
  store.setState({
    isExporting: scene.loading === "export",
    exportProgress: scene.loading === "export"
      ? {
          completed: Math.ceil(orderTotal / 2),
          phase: scene.exportPhase ?? "capturing",
          total: orderTotal,
        }
      : null,
    exportFailure: scene.exportFailureKind
      ? {
          kind: scene.exportFailureKind,
          savedCount: scene.exportFailureKind === "galleryPartialWrite" ? 1 : 0,
          totalCount: orderTotal,
        }
      : null,
    isProcessingImage: scene.loading === "import",
    errorKey: scene.expect === "customize.replacementFailed" ? "errors." + scene.error : null,
    error: scene.expect !== "customize.replacementFailed" && scene.error && !scene.id.endsWith("-overlap") && !scene.id.endsWith("-bounds-error")
      ? i18n.t("errors." + scene.error, { panel: i18n.t("panels.buttonBox") }) : null,
  });
}
