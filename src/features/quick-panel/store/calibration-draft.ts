import {
  areButtonsValid,
  arePanelsValid,
  getButtonPanelRects,
  scaleButtonsToOuter,
  scaleControlPanelsToOuter,
  scaleRect,
  validOuterRect,
} from "../model/calibration-geometry";
import {
  getButtonPanelItems,
  getInitialAdvancedPanels,
} from "../model/calibration-presets";
import { controlPanelIcons } from "../model/control-icons";
import { getPanelLabel } from "../model/i18n";
import { panelIds } from "../model/panel-ids";
import type {
  ActiveCalibrationDraft,
  AdvancedButtonsCalibration,
  AdvancedCalibration,
  AdvancedCombinedCalibration,
  AdvancedSnapGrid,
  AdvancedTarget,
  ControlPanelId,
  EditablePanelItem,
  PanelId,
  PanelRect,
  PanelRects,
  PickedImage,
} from "../model/types";

export interface SavedTargetCalibrations {
  advancedCalibration: AdvancedCalibration | null;
  advancedButtonsCalibration: AdvancedButtonsCalibration | null;
  advancedCombinedCalibration: AdvancedCombinedCalibration | null;
}

export type SerializedCalibration =
  | { target: "controls"; calibration: AdvancedCalibration }
  | { target: "buttons"; calibration: AdvancedButtonsCalibration }
  | { target: "combined"; calibration: AdvancedCombinedCalibration };

export type CalibrationDraftErrorKey =
  | "errors.selectControl"
  | "errors.selectCombinedButton"
  | "errors.invalidAdvancedPanels"
  | "errors.invalidCombinedPanels";

export type CalibrationSerializationResult =
  | ({ ok: true } & SerializedCalibration)
  | { ok: false; errorKey: CalibrationDraftErrorKey };

export function sanitizeEnabledControls(
  panels: ControlPanelId[] | undefined,
): ControlPanelId[] {
  const uniquePanels =
    panels?.filter(
      (id, index) => panelIds.includes(id) && panels.indexOf(id) === index,
    ) ?? [];

  return uniquePanels.length > 0
    ? panelIds.filter((id) => uniquePanels.includes(id))
    : [...panelIds];
}

export function createInitialCalibrationDraft(
  target: AdvancedTarget,
  saved: SavedTargetCalibrations,
): ActiveCalibrationDraft {
  if (target === "buttons") {
    const buttons = saved.advancedButtonsCalibration;
    return {
      target: "buttons",
      screenshot: null,
      outerRect: buttons?.outerRect ?? null,
      buttons: buttons?.buttons ?? [],
    };
  }
  if (target === "combined") {
    const combined = saved.advancedCombinedCalibration;
    return {
      target: "combined",
      screenshot: null,
      outerRect: combined?.outerRect ?? null,
      enabledControls: combined
        ? sanitizeEnabledControls(combined.enabledControls)
        : [...panelIds],
      controlPanels: combined?.controlPanels ?? null,
      buttons: combined?.buttons ?? [],
    };
  }
  const controls = saved.advancedCalibration;
  return {
    target: "controls",
    screenshot: null,
    outerRect: controls?.outerRect ?? null,
    enabledControls: controls
      ? sanitizeEnabledControls(controls.enabledPanels)
      : [...panelIds],
    controlPanels: controls?.panels ?? null,
  };
}

export function createCalibrationDraftFromScreenshot(
  target: AdvancedTarget,
  screenshot: PickedImage,
  suggestedOuter: PanelRect,
  saved: SavedTargetCalibrations,
): ActiveCalibrationDraft {
  if (target === "buttons") {
    const calibration = saved.advancedButtonsCalibration;
    if (!calibration) {
      return {
        target: "buttons",
        screenshot,
        outerRect: suggestedOuter,
        buttons: [],
      };
    }
    const outerRect = scaleRect(
      calibration.outerRect,
      screenshot.width / calibration.screenshotWidth,
      screenshot.height / calibration.screenshotHeight,
    );
    return {
      target: "buttons",
      screenshot,
      outerRect,
      buttons: scaleButtonsToOuter(
        calibration.buttons,
        calibration.outerRect,
        outerRect,
      ),
    };
  }

  if (target === "combined") {
    const calibration = saved.advancedCombinedCalibration;
    if (!calibration) {
      return {
        target: "combined",
        screenshot,
        outerRect: suggestedOuter,
        enabledControls: [...panelIds],
        controlPanels: null,
        buttons: [],
      };
    }
    const outerRect = scaleRect(
      calibration.outerRect,
      screenshot.width / calibration.screenshotWidth,
      screenshot.height / calibration.screenshotHeight,
    );
    return {
      target: "combined",
      screenshot,
      outerRect,
      enabledControls: sanitizeEnabledControls(calibration.enabledControls),
      controlPanels: scaleControlPanelsToOuter(
        calibration.controlPanels,
        calibration.outerRect,
        outerRect,
      ),
      buttons: scaleButtonsToOuter(
        calibration.buttons,
        calibration.outerRect,
        outerRect,
      ),
    };
  }

  const calibration = saved.advancedCalibration;
  if (!calibration) {
    return {
      target: "controls",
      screenshot,
      outerRect: suggestedOuter,
      enabledControls: [...panelIds],
      controlPanels: null,
    };
  }
  const outerRect = scaleRect(
    calibration.outerRect,
    screenshot.width / calibration.screenshotWidth,
    screenshot.height / calibration.screenshotHeight,
  );
  return {
    target: "controls",
    screenshot,
    outerRect,
    enabledControls: sanitizeEnabledControls(calibration.enabledPanels),
    controlPanels: scaleControlPanelsToOuter(
      calibration.panels,
      calibration.outerRect,
      outerRect,
    ),
  };
}

export function scaleCalibrationDraftToOuter(
  draft: ActiveCalibrationDraft,
  outerRect: PanelRect,
): ActiveCalibrationDraft {
  if (!draft.outerRect) {
    return { ...draft, outerRect };
  }
  if (draft.target === "buttons") {
    return {
      ...draft,
      outerRect,
      buttons: scaleButtonsToOuter(draft.buttons, draft.outerRect, outerRect),
    };
  }
  if (draft.target === "combined") {
    return {
      ...draft,
      outerRect,
      controlPanels: draft.controlPanels
        ? scaleControlPanelsToOuter(
            draft.controlPanels,
            draft.outerRect,
            outerRect,
          )
        : null,
      buttons: scaleButtonsToOuter(draft.buttons, draft.outerRect, outerRect),
    };
  }
  return {
    ...draft,
    outerRect,
    controlPanels: draft.controlPanels
      ? scaleControlPanelsToOuter(
          draft.controlPanels,
          draft.outerRect,
          outerRect,
        )
      : null,
  };
}

export function confirmCalibrationDraftOuterRect(
  draft: ActiveCalibrationDraft | null,
): ActiveCalibrationDraft | null {
  if (!draft || !validOuterRect(draft.outerRect, draft.screenshot)) {
    return null;
  }
  if (draft.target === "buttons") {
    return draft;
  }
  if (draft.controlPanels) {
    return draft;
  }
  return {
    ...draft,
    controlPanels: getInitialAdvancedPanels(draft.outerRect),
  };
}

export function updateCalibrationDraftPanel(
  draft: ActiveCalibrationDraft | null,
  id: PanelId,
  rect: PanelRect,
): ActiveCalibrationDraft | null {
  if (!draft) {
    return null;
  }
  if (draft.target === "controls") {
    if (
      draft.controlPanels &&
      draft.enabledControls.includes(id as ControlPanelId)
    ) {
      return {
        ...draft,
        controlPanels: { ...draft.controlPanels, [id]: rect },
      };
    }
    return draft;
  }
  if (draft.target === "buttons") {
    if (draft.buttons.some((button) => button.id === id)) {
      return {
        ...draft,
        buttons: draft.buttons.map((button) =>
          button.id === id ? { ...button, rect } : button,
        ),
      };
    }
    return draft;
  }
  if (
    draft.controlPanels &&
    draft.enabledControls.includes(id as ControlPanelId)
  ) {
    return {
      ...draft,
      controlPanels: { ...draft.controlPanels, [id]: rect },
    };
  }
  if (draft.buttons.some((button) => button.id === id)) {
    return {
      ...draft,
      buttons: draft.buttons.map((button) =>
        button.id === id ? { ...button, rect } : button,
      ),
    };
  }
  return draft;
}

export function getDraftPanelOrder(draft: ActiveCalibrationDraft): PanelId[] {
  if (draft.target === "buttons") {
    return draft.buttons.map((button) => button.id);
  }
  const controls = panelIds.filter((id) => draft.enabledControls.includes(id));
  if (draft.target === "controls") {
    return controls;
  }
  return [...controls, ...draft.buttons.map((button) => button.id)];
}

export function getDraftPanelItems(
  draft: ActiveCalibrationDraft,
): EditablePanelItem[] {
  if (draft.target === "buttons") {
    return getButtonPanelItems(draft.buttons);
  }
  const controls: EditablePanelItem[] = panelIds
    .filter((id) => draft.enabledControls.includes(id))
    .map((id) => ({
      id,
      label: getPanelLabel(id),
      family: "control",
      iconName: controlPanelIcons[id],
    }));
  if (draft.target === "controls") {
    return controls;
  }
  if (!draft.controlPanels) {
    return [];
  }
  return [...controls, ...getButtonPanelItems(draft.buttons)];
}

export function getDraftPanelRects(
  draft: ActiveCalibrationDraft,
): PanelRects | null {
  if (draft.target === "buttons") {
    return getButtonPanelRects(draft.buttons);
  }
  if (!draft.controlPanels) {
    return null;
  }
  if (draft.target === "controls") {
    return draft.controlPanels;
  }
  const controlPanels = draft.controlPanels;
  const controls: [string, PanelRect][] = panelIds
    .filter((id) => draft.enabledControls.includes(id))
    .map((id) => [id, controlPanels[id]]);
  const buttons = draft.buttons.map(
    (button) => [button.id, button.rect] as const,
  );
  return Object.fromEntries([...controls, ...buttons]);
}

export function serializeCalibrationDraft(
  draft: ActiveCalibrationDraft | null,
  grid: AdvancedSnapGrid,
  fallbackTarget: AdvancedTarget = "controls",
): CalibrationSerializationResult {
  if (!draft) {
    return {
      ok: false,
      errorKey:
        fallbackTarget === "combined"
          ? "errors.selectControl"
          : "errors.invalidAdvancedPanels",
    };
  }

  if (draft.target === "controls") {
    if (
      !draft.screenshot ||
      !validOuterRect(draft.outerRect, draft.screenshot) ||
      !draft.controlPanels ||
      draft.enabledControls.length === 0 ||
      !arePanelsValid(draft.controlPanels, draft.outerRect, draft.enabledControls)
    ) {
      return { ok: false, errorKey: "errors.invalidAdvancedPanels" };
    }
    return {
      ok: true,
      target: "controls",
      calibration: {
        screenshotWidth: draft.screenshot.width,
        screenshotHeight: draft.screenshot.height,
        grid,
        outerRect: draft.outerRect,
        enabledPanels: sanitizeEnabledControls(draft.enabledControls),
        panels: draft.controlPanels,
      },
    };
  }

  if (draft.target === "buttons") {
    if (
      !draft.screenshot ||
      !validOuterRect(draft.outerRect, draft.screenshot) ||
      !areButtonsValid(draft.buttons, draft.outerRect)
    ) {
      return { ok: false, errorKey: "errors.invalidAdvancedPanels" };
    }
    return {
      ok: true,
      target: "buttons",
      calibration: {
        screenshotWidth: draft.screenshot.width,
        screenshotHeight: draft.screenshot.height,
        grid,
        outerRect: draft.outerRect,
        buttons: draft.buttons.map((button) => ({
          ...button,
          rect: { ...button.rect, radius: 0 },
        })),
      },
    };
  }

  if (draft.enabledControls.length === 0) {
    return { ok: false, errorKey: "errors.selectControl" };
  }
  if (draft.buttons.length === 0) {
    return { ok: false, errorKey: "errors.selectCombinedButton" };
  }
  const panelRects = getDraftPanelRects(draft);
  const panelOrder = getDraftPanelOrder(draft);
  if (
    !draft.screenshot ||
    !validOuterRect(draft.outerRect, draft.screenshot) ||
    !draft.controlPanels ||
    !panelRects ||
    !arePanelsValid(panelRects, draft.outerRect, panelOrder)
  ) {
    return { ok: false, errorKey: "errors.invalidCombinedPanels" };
  }
  return {
    ok: true,
    target: "combined",
    calibration: {
      screenshotWidth: draft.screenshot.width,
      screenshotHeight: draft.screenshot.height,
      grid,
      outerRect: draft.outerRect,
      enabledControls: sanitizeEnabledControls(draft.enabledControls),
      controlPanels: draft.controlPanels,
      buttons: draft.buttons.map((button) => ({
        ...button,
        rect: { ...button.rect, radius: 0 },
      })),
    },
  };
}
