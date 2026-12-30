import { createButtonFileNames } from "./button-export-names";
import { getButtonGridSpan } from "./button-identifier-layout";
import { getButtonIconName } from "./button-labels";
import { mapControlPanels } from "./calibration-geometry";
import { createCombinedPanelFileNames } from "./combined-export-names";
import { getButtonLabel, getPanelLabel, translate } from "./i18n";
import { getPanelUnion, scalePresetToUnion } from "./panel-geometry";
import { goodLockOrder, s25PlusOneUi85Preset, visualOrder } from "./preset";
import type {
  AdvancedButtonsCalibration,
  AdvancedCalibration,
  AdvancedCombinedCalibration,
  AdvancedSnapGrid,
  ButtonCalibrationItem,
  ControlPanelRects,
  EditablePanelItem,
  PanelDefinition,
  PanelRect,
  QuickPanelPreset,
} from "./types";

export function getInitialAdvancedPanels(
  outerRect: PanelRect,
): ControlPanelRects {
  const preset = scalePresetToUnion(s25PlusOneUi85Preset, outerRect);
  return mapControlPanels((id) => ({ ...preset.panels[id].rect, radius: 0 }));
}

export function getButtonPanelItems(
  buttons: ButtonCalibrationItem[],
): EditablePanelItem[] {
  return buttons.map((button) => ({
    id: button.id,
    label: getButtonLabel(button.label),
    family: "button",
    iconName: getButtonIconName(button.label, button.customIconId),
  }));
}

interface CreateButtonPanelDefinitionsInput {
  buttons: ButtonCalibrationItem[];
  fileNames: string[];
  grid: AdvancedSnapGrid;
  outerRect: PanelRect;
}

export function createButtonPanelDefinitions(
  input: CreateButtonPanelDefinitionsInput,
): Record<string, PanelDefinition> {
  const referenceCellSize = Math.min(
    input.outerRect.width / input.grid.columns,
    input.outerRect.height / input.grid.rows,
  );
  return Object.fromEntries(
    input.buttons.map((button, index) => [
      button.id,
      {
        id: button.id,
        family: "button",
        label: getButtonLabel(button.label),
        fileName: input.fileNames[index],
        rect: { ...button.rect, radius: 0 },
        buttonIdentifier: {
          ...getButtonGridSpan(button.rect, input.outerRect, input.grid),
          iconName: getButtonIconName(button.label, button.customIconId),
          referenceCellSize,
        },
      },
    ]),
  );
}

export function createAdvancedPreset(
  calibration: AdvancedCalibration,
): QuickPanelPreset {
  const base = scalePresetToUnion(s25PlusOneUi85Preset, calibration.outerRect);
  const enabledVisualOrder = visualOrder.filter((id) =>
    calibration.enabledPanels.includes(id),
  );
  const enabledGoodLockOrder = goodLockOrder.filter((id) =>
    calibration.enabledPanels.includes(id),
  );
  return {
    ...base,
    id: "one-ui-8-5-advanced",
    label: translate("preset.advancedLabel"),
    width: calibration.screenshotWidth,
    height: calibration.screenshotHeight,
    customizationArea: calibration.outerRect,
    visualOrder: enabledVisualOrder,
    goodLockOrder: enabledGoodLockOrder,
    panels: mapControlPanels((id) => ({
      ...base.panels[id],
      id,
      label: getPanelLabel(id),
      rect: { ...calibration.panels[id], radius: 0 },
    })),
  };
}

export function createButtonsPreset(
  calibration: AdvancedButtonsCalibration,
): QuickPanelPreset {
  const fileNames = createButtonFileNames(
    calibration.buttons.map((button) => button.label),
  );
  const order = calibration.buttons.map((button) => button.id);
  return {
    id: "one-ui-8-5-buttons",
    label: "Advanced Buttons",
    width: calibration.screenshotWidth,
    height: calibration.screenshotHeight,
    customizationArea: calibration.outerRect,
    visualOrder: order,
    goodLockOrder: order,
    panels: createButtonPanelDefinitions({
      buttons: calibration.buttons,
      fileNames,
      grid: calibration.grid,
      outerRect: calibration.outerRect,
    }),
  };
}

export function createCombinedPreset(
  calibration: AdvancedCombinedCalibration,
): QuickPanelPreset {
  const controlVisualOrder = visualOrder.filter((id) =>
    calibration.enabledControls.includes(id),
  );
  const controlGoodLockOrder = goodLockOrder.filter((id) =>
    calibration.enabledControls.includes(id),
  );
  const fileNames = createCombinedPanelFileNames(
    controlGoodLockOrder,
    calibration.buttons.map((button) => button.label),
  );
  const controlFileNames = new Map(
    controlGoodLockOrder.map((id, index) => [id, fileNames[index]]),
  );
  const base = createAdvancedPreset({
    ...calibration,
    enabledPanels: calibration.enabledControls,
    panels: calibration.controlPanels,
  });
  const controlPanels: Record<string, PanelDefinition> = Object.fromEntries(
    controlVisualOrder.map((id) => [
      id,
      {
        ...base.panels[id],
        id,
        label: getPanelLabel(id),
        fileName: controlFileNames.get(id) ?? base.panels[id].fileName,
        rect: { ...calibration.controlPanels[id], radius: 0 },
      },
    ]),
  );
  const buttonPanels = createButtonPanelDefinitions({
    buttons: calibration.buttons,
    fileNames: fileNames.slice(controlGoodLockOrder.length),
    grid: calibration.grid,
    outerRect: calibration.outerRect,
  });
  const buttonOrder = calibration.buttons.map((button) => button.id);

  return {
    id: "one-ui-8-5-combined",
    label: translate("preset.combinedLabel"),
    width: calibration.screenshotWidth,
    height: calibration.screenshotHeight,
    customizationArea: calibration.outerRect,
    panels: { ...controlPanels, ...buttonPanels },
    visualOrder: [...controlVisualOrder, ...buttonOrder],
    goodLockOrder: [...controlGoodLockOrder, ...buttonOrder],
  };
}

export function getPanelRectUnion(panels: ControlPanelRects): PanelRect {
  return getPanelUnion(
    createAdvancedPreset({
      screenshotHeight: 1,
      screenshotWidth: 1,
      grid: { columns: 4, rows: 5 },
      outerRect: { x: 0, y: 0, width: 1, height: 1, radius: 0 },
      enabledPanels: visualOrder,
      panels,
    }),
  );
}
