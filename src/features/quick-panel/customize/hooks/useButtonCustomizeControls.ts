import { useState } from "react";
import type {
  ButtonCustomizeSettings,
  ButtonIdentifierPlacementSettings,
} from "../../model/button-customize-settings";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import {
  defaultButtonIdentifierArrangement,
  getButtonIdentifierLayoutKind,
  normalizeButtonIdentifierArrangement,
  type ButtonIdentifierArrangement,
  type ButtonIdentifierPositions,
} from "../../model/button-identifier-layout";
import type { AdvancedTarget, QuickPanelPreset } from "../../model/types";
import {
  defaultButtonIdentifierBackgroundTheme,
  defaultButtonIdentifierColor,
  normalizeButtonIdentifierBackgroundTheme,
  normalizeButtonIdentifierColor,
  type ButtonIdentifierAppearance,
  type ButtonIdentifierBackgroundTheme,
} from "../../model/button-identifier-color";
import {
  loadButtonCustomizeSettings,
  loadCombinedButtonImageIntensity,
  saveButtonCustomizeSettings,
  saveCombinedButtonImageIntensity,
} from "../../store/storage";

export interface ButtonCustomizeControlState {
  buttonIdentifierArrangement: ButtonIdentifierArrangement;
  buttonIdentifierBackgroundTheme: ButtonIdentifierBackgroundTheme;
  buttonIdentifierColor: string;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  buttonIdentifierOpacity: number;
  buttonPanelOpacity: number;
  hasCornerButtons: boolean;
  hasHorizontalButtons: boolean;
  hasSingleButtons: boolean;
  hasVerticalButtons: boolean;
  horizontalIdentifierPadding: number;
  horizontalIdentifierPosition: number;
  identifierPositions: ButtonIdentifierPositions;
  commitButtonPanelOpacity: (value: number) => void;
  setButtonIdentifierAppearance: (appearance: ButtonIdentifierAppearance) => void;
  setButtonIdentifierPlacement: (placement: ButtonIdentifierPlacementSettings) => void;
  setButtonPanelOpacity: (value: number) => void;
  setButtonIdentifierContentMode: (value: ButtonIdentifierContentMode) => void;
  verticalIdentifierPosition: number;
}

export function useButtonCustomizeControls(
  preset: QuickPanelPreset,
  target: AdvancedTarget | null,
): ButtonCustomizeControlState {
  const [settings, setSettings] = useState<ButtonCustomizeSettings>(
    loadButtonCustomizeSettings,
  );
  const [combinedButtonPanelOpacity, setCombinedButtonPanelOpacity] = useState(
    loadCombinedButtonImageIntensity,
  );
  const setSetting = <K extends keyof ButtonCustomizeSettings>(
    key: K,
    value: ButtonCustomizeSettings[K],
  ) => {
    setSettings((current) => {
      return Object.is(current[key], value)
        ? current
        : { ...current, [key]: value };
    });
  };
  const commitSetting = <K extends keyof ButtonCustomizeSettings>(
    key: K,
    value: ButtonCustomizeSettings[K],
  ) => {
    setSettings((current) => {
      const next = Object.is(current[key], value)
        ? current
        : { ...current, [key]: value };
      saveButtonCustomizeSettings(next);
      return next;
    });
  };
  const orientations = preset.visualOrder.map((id) => {
    const identifier = preset.panels[id]?.buttonIdentifier;
    return identifier ? getButtonIdentifierLayoutKind(identifier) : null;
  });
  return {
    buttonIdentifierArrangement: settings.buttonIdentifierArrangement,
    buttonIdentifierBackgroundTheme: settings.buttonIdentifierBackgroundTheme,
    buttonIdentifierColor: settings.buttonIdentifierColor,
    buttonIdentifierContentMode: settings.buttonIdentifierContentMode,
    buttonIdentifierOpacity: settings.buttonIdentifierOpacity,
    buttonPanelOpacity:
      target === "combined"
        ? combinedButtonPanelOpacity
        : settings.buttonPanelOpacity,
    hasCornerButtons: orientations.includes("corner"),
    hasHorizontalButtons: orientations.includes("horizontal"),
    hasSingleButtons: orientations.includes("single"),
    hasVerticalButtons: orientations.includes("vertical"),
    horizontalIdentifierPadding: settings.horizontalIdentifierPadding,
    horizontalIdentifierPosition: settings.horizontalIdentifierPosition,
    identifierPositions: {
      arrangement: settings.buttonIdentifierArrangement,
      horizontal: settings.horizontalIdentifierPosition / 100,
      horizontalPadding: settings.horizontalIdentifierPadding / 100,
      vertical: settings.verticalIdentifierPosition / 100,
    },
    commitButtonPanelOpacity: (value) => {
      const next = clampPercentage(value);
      if (target === "combined") {
        setCombinedButtonPanelOpacity(next);
        saveCombinedButtonImageIntensity(next);
        return;
      }
      commitSetting("buttonPanelOpacity", next);
    },
    setButtonIdentifierAppearance: ({ backgroundTheme, color, opacity }) => {
      setSettings((current) => {
        const next = {
          ...current,
          buttonIdentifierBackgroundTheme:
            normalizeButtonIdentifierBackgroundTheme(backgroundTheme)
            ?? defaultButtonIdentifierBackgroundTheme,
          buttonIdentifierColor:
            normalizeButtonIdentifierColor(color) ?? defaultButtonIdentifierColor,
          buttonIdentifierOpacity: clampPercentage(opacity),
        };
        saveButtonCustomizeSettings(next);
        return next;
      });
    },
    setButtonIdentifierPlacement: ({
      buttonIdentifierArrangement,
      horizontalIdentifierPadding,
      horizontalIdentifierPosition,
      verticalIdentifierPosition,
    }) => {
      setSettings((current) => {
        const next: ButtonCustomizeSettings = {
          ...current,
          buttonIdentifierArrangement:
            normalizeButtonIdentifierArrangement(buttonIdentifierArrangement)
            ?? defaultButtonIdentifierArrangement,
          horizontalIdentifierPadding: clampPercentage(horizontalIdentifierPadding),
          horizontalIdentifierPosition: clampPercentage(horizontalIdentifierPosition),
          verticalIdentifierPosition: clampPercentage(verticalIdentifierPosition),
        };
        saveButtonCustomizeSettings(next);
        return next;
      });
    },
    setButtonPanelOpacity: (value) => {
      const next = clampPercentage(value);
      if (target === "combined") {
        setCombinedButtonPanelOpacity(next);
        return;
      }
      setSetting("buttonPanelOpacity", next);
    },
    setButtonIdentifierContentMode: (value) =>
      commitSetting("buttonIdentifierContentMode", value),
    verticalIdentifierPosition: settings.verticalIdentifierPosition,
  };
}

function clampPercentage(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}
