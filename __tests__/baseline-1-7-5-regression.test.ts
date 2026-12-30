import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  arePanelsValid,
  createAdvancedPreset,
} from "@/features/quick-panel/calibration/advanced/advanced-geometry";
import { createButtonsPreset } from "@/features/quick-panel/calibration/advanced/buttons-geometry";
import { createCombinedPreset } from "@/features/quick-panel/calibration/advanced/combined/combined-preset";
import { getPanelImageTransform } from "@/features/quick-panel/customize/panel-image-transform";
import {
  getButtonDisplayLabel,
  getButtonIconName,
} from "@/features/quick-panel/model/button-labels";
import {
  clampTransform,
  getFitTransform,
} from "@/features/quick-panel/model/image-placement";
import {
  getExportSquareRect,
  exportSidePixels,
} from "@/features/quick-panel/model/panel-geometry";
import {
  loadCalibrations,
  loadLastExportedAdvancedTarget,
  loadLastExportedMode,
  saveCalibrations,
} from "@/features/quick-panel/store/calibration-storage";
import { loadAcknowledgedReleaseAnnouncement } from "@/features/quick-panel/store/launch-storage";
import {
  hasSeenHelp,
  loadButtonCustomizeSettings,
  loadCombinedButtonImageIntensity,
  loadLastImageDiskCacheClearAt,
  loadSnapSensitivity,
} from "@/features/quick-panel/store/preferences-storage";
import { createEmptyQuickPanelStateData } from "@/features/quick-panel/store/quick-panel-defaults";
import { getTargetState } from "@/features/quick-panel/store/quick-panel-transitions";
import en from "../i18next/locales/en";
import es from "../i18next/locales/es";
import zh from "../i18next/locales/zh";
import {
  baselineFailureFixtures,
  buttonsOnlyBaseline,
  combinedTargetBaseline,
  controlsOnlyBaseline,
  controlsOuterRect,
  denseCombinedProfilingFixture,
  freshUncalibratedTargets,
  highContrastAlignmentPhotoFixture,
  invalidCalibrationRects,
  legacy1xCustomizeSettings,
  legacyFull1xMmkvSnapshot,
  legacyPreferencesOnly1xMmkvSnapshot,
  legacyRetiredKeysOnly1xMmkvSnapshot,
  legacyUnrecognizedKeyMmkvSnapshot,
  longAndCustomButtonsFixture,
  reusedThreeTargetCalibrations,
  singleCellButtonsBaseline,
} from "../test-fixtures/qpbc-baseline-fixtures";

interface MmkvTestGlobal {
  __mmkvStore?: Map<string, boolean | string>;
}

function seedMmkv(entries: Readonly<Record<string, boolean | string>>) {
  const store = (globalThis as typeof globalThis & MmkvTestGlobal).__mmkvStore;
  store?.clear();
  for (const [key, value] of Object.entries(entries)) {
    store?.set(key, value);
  }
}

function resolveKey(
  tree: Record<string, unknown>,
  dottedKey: string,
): string | undefined {
  const value = dottedKey
    .split(".")
    .reduce<unknown>(
      (node, segment) =>
        node && typeof node === "object"
          ? (node as Record<string, unknown>)[segment]
          : undefined,
      tree,
    );
  return typeof value === "string" ? value : undefined;
}

describe("1.7.5 regression baseline fixtures", () => {
  it("preserves all three independent targets and legacy 1.x preferences in storage", () => {
    seedMmkv(legacyFull1xMmkvSnapshot);

    expect(loadCalibrations()).toEqual(reusedThreeTargetCalibrations);
    expect(loadButtonCustomizeSettings()).toEqual({
      buttonIdentifierAppearance: {
        circle: { color: "#FFFFFF", opacity: 72 },
        icon: { color: "#13767F", opacity: 72 },
        label: { color: "#FFFFFF", opacity: 72 },
      },
      buttonIdentifierArrangement: legacy1xCustomizeSettings.buttonIdentifierArrangement,
      buttonIdentifierContentMode: legacy1xCustomizeSettings.buttonIdentifierContentMode,
      buttonPanelOpacity: legacy1xCustomizeSettings.buttonPanelOpacity,
      horizontalIdentifierPadding: legacy1xCustomizeSettings.horizontalIdentifierPadding,
      horizontalIdentifierPosition: legacy1xCustomizeSettings.horizontalIdentifierPosition,
      verticalIdentifierPosition: legacy1xCustomizeSettings.verticalIdentifierPosition,
    });
    expect(loadCombinedButtonImageIntensity()).toBe(64);
    expect(loadSnapSensitivity()).toBe("strong");
    expect(loadLastExportedMode()).toBe("advanced");
    expect(loadLastExportedAdvancedTarget()).toBe("combined");
    expect(hasSeenHelp("select-mode")).toBe(true);
    expect(hasSeenHelp("calibration-outer")).toBe(true);
    expect(hasSeenHelp("advanced-calibration-panel-alignment")).toBe(true);
    expect(loadAcknowledgedReleaseAnnouncement()).toBe(
      legacyFull1xMmkvSnapshot["quick-panel.acknowledged-release-announcement"],
    );
    expect(loadLastImageDiskCacheClearAt()).toBe(1766640000000);
  });

  it("keeps upgrade snapshots distinguishable for preference-only, retired, and unrecognized keys", () => {
    for (const snapshot of [
      legacyPreferencesOnly1xMmkvSnapshot,
      legacyRetiredKeysOnly1xMmkvSnapshot,
      legacyUnrecognizedKeyMmkvSnapshot,
    ]) {
      seedMmkv(snapshot);
      const store = (globalThis as typeof globalThis & MmkvTestGlobal).__mmkvStore;
      expect(store?.size).toBeGreaterThan(0);
      expect(loadCalibrations()).toEqual(freshUncalibratedTargets);
    }
  });

  it("routes fresh targets to calibration and reused targets directly to image selection", () => {
    saveCalibrations(reusedThreeTargetCalibrations);
    const saved = loadCalibrations();

    for (const target of ["controls", "buttons", "combined"] as const) {
      const freshState = getTargetState(target, createEmptyQuickPanelStateData());
      expect(freshState.step).toBe("advancedCalibration");

      const reusedState = getTargetState(target, {
        ...createEmptyQuickPanelStateData(),
        advancedCalibration: saved.advancedControls,
        advancedButtonsCalibration: saved.advancedButtons,
        advancedCombinedCalibration: saved.advancedCombined,
      });
      expect(reusedState.step).toBe("imageSelection");
      expect(reusedState.selectedAdvancedTarget).toBe(target);
    }
  });

  it("preserves Good Lock order for Controls, selection order for Buttons, and long/custom icons across locales", () => {
    const controlsPreset = createAdvancedPreset(controlsOnlyBaseline);
    expect(controlsPreset.goodLockOrder).toEqual([
      "buttonBox",
      "mediaPlayer",
      "brightness",
      "volume",
    ]);

    const buttonsPreset = createButtonsPreset(buttonsOnlyBaseline);
    expect(buttonsPreset.goodLockOrder).toEqual(
      longAndCustomButtonsFixture.map((item) => item.id),
    );
    expect(
      longAndCustomButtonsFixture.map((item) =>
        getButtonIconName(item.label, item.customIconId),
      ),
    ).toEqual([
      "battery-charging",
      "eye",
      "music",
      "shield",
      "moon",
      "volume-x",
    ]);

    const combinedPreset = createCombinedPreset(combinedTargetBaseline);
    expect(combinedPreset.goodLockOrder).toEqual([
      "buttonBox",
      "mediaPlayer",
      "brightness",
      "volume",
      "button-1",
      "button-2",
      "button-3",
      "button-4",
      "button-5",
    ]);

    for (const locale of [en.translation, zh.translation, es.translation]) {
      const translate = (key: string) =>
        resolveKey(locale as Record<string, unknown>, key) ?? key;
      expect(getButtonDisplayLabel("Wireless PowerShare", translate)).not.toBe(
        "buttonLabels.wireless-powershare",
      );
      expect(getButtonDisplayLabel("Shazam Music Recognition", translate)).toBe(
        "Shazam Music Recognition",
      );
    }
  });

  it("validates single-cell and dense 8x8 profiling fixtures and rejects failure geometries", () => {
    const singleButtonRects = Object.fromEntries(
      singleCellButtonsBaseline.buttons.map((item) => [item.id, item.rect]),
    );
    expect(
      arePanelsValid(
        singleButtonRects,
        singleCellButtonsBaseline.outerRect,
        singleCellButtonsBaseline.buttons.map((item) => item.id),
      ),
    ).toBe(true);

    const denseRects = {
      ...denseCombinedProfilingFixture.controlPanels,
      ...Object.fromEntries(
        denseCombinedProfilingFixture.buttons.map((item) => [item.id, item.rect]),
      ),
    };
    const denseEnabled = [
      ...denseCombinedProfilingFixture.enabledControls,
      ...denseCombinedProfilingFixture.buttons.map((item) => item.id),
    ];
    expect(denseEnabled).toHaveLength(16);
    expect(
      arePanelsValid(
        denseRects,
        denseCombinedProfilingFixture.outerRect,
        denseEnabled,
      ),
    ).toBe(true);

    const densePreset = createCombinedPreset(denseCombinedProfilingFixture);
    expect(densePreset.goodLockOrder).toHaveLength(16);
    expect(densePreset.goodLockOrder.slice(0, 4)).toEqual([
      "buttonBox",
      "mediaPlayer",
      "brightness",
      "volume",
    ]);

    expect(
      arePanelsValid(
        invalidCalibrationRects.outOfBoundsControls,
        controlsOuterRect,
        controlsOnlyBaseline.enabledPanels,
      ),
    ).toBe(false);
    expect(
      arePanelsValid(
        invalidCalibrationRects.overlappingControls,
        controlsOuterRect,
        controlsOnlyBaseline.enabledPanels,
      ),
    ).toBe(false);
    expect(
      arePanelsValid(
        controlsOnlyBaseline.panels,
        controlsOuterRect,
        invalidCalibrationRects.emptyControls,
      ),
    ).toBe(false);
  });

  it("keeps every failure fixture backed by synchronized localized copy", () => {
    for (const fixture of baselineFailureFixtures) {
      for (const locale of [en.translation, zh.translation, es.translation]) {
        const message = resolveKey(
          locale as Record<string, unknown>,
          fixture.errorKey,
        );
        expect(typeof message).toBe("string");
        expect(message?.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("verifies the committed high-contrast alignment photo and shared preview/export transform", () => {
    const photoPath = path.resolve(
      process.cwd(),
      highContrastAlignmentPhotoFixture.relativePath,
    );
    const bytes = fs.readFileSync(photoPath);
    const sha256 = crypto
      .createHash("sha256")
      .update(bytes)
      .digest("hex")
      .toUpperCase();
    expect(sha256).toBe(highContrastAlignmentPhotoFixture.sha256);

    const combinedPreset = createCombinedPreset(combinedTargetBaseline);
    const fit = getFitTransform(
      highContrastAlignmentPhotoFixture.pickedImage,
      combinedPreset,
    );
    const clamped = clampTransform(
      { x: fit.x - 12, y: fit.y - 18, scale: fit.scale * 1.15 },
      highContrastAlignmentPhotoFixture.pickedImage,
      combinedPreset,
    );

    const panel = combinedPreset.panels.buttonBox;
    const exportSquare = getExportSquareRect(panel);
    const previewTransform = getPanelImageTransform({
      panelX: exportSquare.x,
      panelY: exportSquare.y,
      previewScale: exportSidePixels / exportSquare.width,
      transform: clamped,
    });
    expect(Number.isFinite(previewTransform.scale)).toBe(true);
    expect(previewTransform.scale).toBeGreaterThan(0);
  });
});
