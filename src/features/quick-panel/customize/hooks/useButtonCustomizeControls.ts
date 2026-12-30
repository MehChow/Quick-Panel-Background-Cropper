import { useRef, useState } from "react";
import type {
  ButtonCustomizeSettings,
  ButtonIdentifierPlacementSettings,
} from "../../model/button-customize-settings";
import {
  normalizeButtonIdentifierAppearance,
  type ButtonIdentifierAppearance,
} from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import {
  defaultButtonIdentifierArrangement,
  getButtonIdentifierLayoutKind,
  normalizeButtonIdentifierArrangement,
  type ButtonIdentifierPositions,
} from "../../model/button-identifier-layout";
import type { AdvancedTarget, QuickPanelPreset } from "../../model/types";
import {
  loadButtonCustomizeSettings,
  loadCombinedButtonImageIntensity,
  saveButtonCustomizeSettings,
  saveCombinedButtonImageIntensity,
} from "../../store/preferences-storage";

export interface ButtonLayoutCapabilities {
  hasCornerButtons: boolean;
  hasHorizontalButtons: boolean;
  hasSingleButtons: boolean;
  hasVerticalButtons: boolean;
}

export interface ButtonCustomizeControlState {
  buttonIdentifierAppearance: ButtonIdentifierAppearance;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  buttonPanelOpacity: number;
  identifierPositions: ButtonIdentifierPositions;
  layout: ButtonLayoutCapabilities;
  placement: ButtonIdentifierPlacementSettings;
  commitButtonPanelOpacity: (value: number) => void;
  setButtonIdentifierAppearance: (appearance: ButtonIdentifierAppearance) => void;
  setButtonIdentifierPlacement: (placement: ButtonIdentifierPlacementSettings) => void;
  setButtonPanelOpacity: (value: number) => void;
  setButtonIdentifierContentMode: (value: ButtonIdentifierContentMode) => void;
}

function deriveButtonLayoutCapabilities(
  preset: QuickPanelPreset,
): ButtonLayoutCapabilities {
  const orientations = preset.visualOrder.map((id) => {
    const identifier = preset.panels[id]?.buttonIdentifier;
    return identifier ? getButtonIdentifierLayoutKind(identifier) : null;
  });
  return {
    hasCornerButtons: orientations.includes("corner"),
    hasHorizontalButtons: orientations.includes("horizontal"),
    hasSingleButtons: orientations.includes("single"),
    hasVerticalButtons: orientations.includes("vertical"),
  };
}

function updateButtonCustomizeSetting<K extends keyof ButtonCustomizeSettings>(
  current: ButtonCustomizeSettings,
  key: K,
  value: ButtonCustomizeSettings[K],
): ButtonCustomizeSettings {
  return Object.is(current[key], value) ? current : { ...current, [key]: value };
}

function updateButtonCustomizeAppearance(
  current: ButtonCustomizeSettings,
  appearance: ButtonIdentifierAppearance,
): ButtonCustomizeSettings {
  return {
    ...current,
    buttonIdentifierAppearance: normalizeButtonIdentifierAppearance(appearance),
  };
}

function updateButtonCustomizePlacement(
  current: ButtonCustomizeSettings,
  {
    buttonIdentifierArrangement,
    horizontalIdentifierPadding,
    horizontalIdentifierPosition,
    verticalIdentifierPosition,
  }: ButtonIdentifierPlacementSettings,
): ButtonCustomizeSettings {
  return {
    ...current,
    buttonIdentifierArrangement:
      normalizeButtonIdentifierArrangement(buttonIdentifierArrangement)
      ?? defaultButtonIdentifierArrangement,
    horizontalIdentifierPadding: clampPercentage(horizontalIdentifierPadding),
    horizontalIdentifierPosition: clampPercentage(horizontalIdentifierPosition),
    verticalIdentifierPosition: clampPercentage(verticalIdentifierPosition),
  };
}

export function useButtonCustomizeControls(
  preset: QuickPanelPreset,
  target: AdvancedTarget | null,
): ButtonCustomizeControlState {
  const [settings, setSettings] = useState<ButtonCustomizeSettings>(
    loadButtonCustomizeSettings,
  );
  const latestSettingsRef = useRef<ButtonCustomizeSettings>(settings);
  const [combinedButtonPanelOpacity, setCombinedButtonPanelOpacity] = useState(
    loadCombinedButtonImageIntensity,
  );

  const applySettings = (
    updater: (current: ButtonCustomizeSettings) => ButtonCustomizeSettings,
    persist: boolean,
  ) => {
    const current = latestSettingsRef.current;
    const next = updater(current);
    if (next !== current) {
      latestSettingsRef.current = next;
      setSettings(next);
    }
    if (persist) {
      saveButtonCustomizeSettings(next);
    }
  };

  const placement: ButtonIdentifierPlacementSettings = {
    buttonIdentifierArrangement: settings.buttonIdentifierArrangement,
    horizontalIdentifierPadding: settings.horizontalIdentifierPadding,
    horizontalIdentifierPosition: settings.horizontalIdentifierPosition,
    verticalIdentifierPosition: settings.verticalIdentifierPosition,
  };

  return {
    buttonIdentifierAppearance: settings.buttonIdentifierAppearance,
    buttonIdentifierContentMode: settings.buttonIdentifierContentMode,
    buttonPanelOpacity:
      target === "combined"
        ? combinedButtonPanelOpacity
        : settings.buttonPanelOpacity,
    identifierPositions: {
      arrangement: settings.buttonIdentifierArrangement,
      horizontal: settings.horizontalIdentifierPosition / 100,
      horizontalPadding: settings.horizontalIdentifierPadding / 100,
      vertical: settings.verticalIdentifierPosition / 100,
    },
    layout: deriveButtonLayoutCapabilities(preset),
    placement,
    commitButtonPanelOpacity: (value) => {
      const next = clampPercentage(value);
      if (target === "combined") {
        setCombinedButtonPanelOpacity(next);
        saveCombinedButtonImageIntensity(next);
        return;
      }
      applySettings(
        (current) =>
          updateButtonCustomizeSetting(current, "buttonPanelOpacity", next),
        true,
      );
    },
    setButtonIdentifierAppearance: (appearance) => {
      applySettings(
        (current) => updateButtonCustomizeAppearance(current, appearance),
        true,
      );
    },
    setButtonIdentifierPlacement: (nextPlacement) => {
      applySettings(
        (current) => updateButtonCustomizePlacement(current, nextPlacement),
        true,
      );
    },
    setButtonPanelOpacity: (value) => {
      const next = clampPercentage(value);
      if (target === "combined") {
        setCombinedButtonPanelOpacity(next);
        return;
      }
      applySettings(
        (current) =>
          updateButtonCustomizeSetting(current, "buttonPanelOpacity", next),
        false,
      );
    },
    setButtonIdentifierContentMode: (value) => {
      applySettings(
        (current) =>
          updateButtonCustomizeSetting(
            current,
            "buttonIdentifierContentMode",
            value,
          ),
        true,
      );
    },
  };
}

function clampPercentage(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}
