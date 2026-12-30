import type { AdvancedTarget } from "../model/types";
import {
  parseCalibrations,
  type SavedCalibrations,
} from "./persistence/calibration-codecs";
import {
  calibrationsKey,
  getV2Storage,
  lastExportedAdvancedTargetKey,
  lastExportedModeKey,
} from "./persistence/storage-instance";

export type { SavedCalibrations };

export type StoredMode = "default" | "advanced";

export function getDefaultPreselectedTarget(
  savedTarget: AdvancedTarget | null = loadLastExportedAdvancedTarget(),
): AdvancedTarget {
  return savedTarget ?? "controls";
}

export function loadCalibrations(): SavedCalibrations {
  return (
    parseCalibrations(getV2Storage().getString(calibrationsKey)) ?? {
      default: null,
      advancedControls: null,
      advancedButtons: null,
      advancedCombined: null,
    }
  );
}

export function saveTargetCalibrations(
  targets: Omit<SavedCalibrations, "default">,
) {
  saveCalibrations({ default: loadCalibrations().default, ...targets });
}

export function saveCalibrations(calibrations: SavedCalibrations) {
  getV2Storage().set(calibrationsKey, JSON.stringify(calibrations));
}

export function loadLastExportedMode(): StoredMode | null {
  const savedMode = getV2Storage().getString(lastExportedModeKey);
  return isStoredMode(savedMode) ? savedMode : null;
}

export function saveLastExportedMode(mode: StoredMode) {
  getV2Storage().set(lastExportedModeKey, mode);
}

export function loadLastExportedAdvancedTarget(): AdvancedTarget | null {
  const savedTarget = getV2Storage().getString(lastExportedAdvancedTargetKey);
  return isAdvancedTarget(savedTarget) ? savedTarget : null;
}

export function saveLastExportedAdvancedTarget(target: AdvancedTarget) {
  getV2Storage().set(lastExportedAdvancedTargetKey, target);
}

function isStoredMode(value: unknown): value is StoredMode {
  return value === "default" || value === "advanced";
}

function isAdvancedTarget(value: unknown): value is AdvancedTarget {
  return value === "controls" || value === "buttons" || value === "combined";
}
