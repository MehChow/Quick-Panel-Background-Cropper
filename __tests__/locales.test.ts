import fs from "node:fs";
import path from "node:path";
import { activeReleaseAnnouncement } from "../src/features/quick-panel/release/ReleaseAnnouncementContent";
import { buttonLabelCatalog } from "../src/features/quick-panel/model/button-labels";
import * as localeResources from "../i18next/resources";

const { enLocale, esLocale, zhLocale } = localeResources;

interface LocaleLeafMap {
  [path: string]: string;
}

function flattenLocale(
  value: Record<string, unknown>,
  prefix = "",
): LocaleLeafMap {
  const result: LocaleLeafMap = {};
  for (const [key, entry] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof entry === "string") {
      result[path] = entry;
    } else if (entry && typeof entry === "object") {
      Object.assign(result, flattenLocale(entry as Record<string, unknown>, path));
    }
  }
  return result;
}

function getPlaceholders(value: string): string[] {
  return Array.from(value.matchAll(/\{\{([^}]+)\}\}/g), (match) => match[1]).sort();
}

describe("locale completeness", () => {
  it.each([
    ["Spanish", esLocale],
    ["Traditional Chinese", zhLocale],
  ] as const)("matches every English key with a non-empty %s value", (_name, locale) => {
    const english = flattenLocale(enLocale.translation);
    const localized = flattenLocale(locale.translation);
    expect(Object.keys(localized).sort()).toEqual(Object.keys(english).sort());
    for (const value of Object.values(localized)) {
      expect(value.trim()).not.toBe("");
    }
  });

  it("preserves English interpolation placeholders and intentional line breaks", () => {
    expect(esLocale).toBeDefined();
    if (!esLocale) return;

    const english = flattenLocale(enLocale.translation);
    const spanish = flattenLocale(esLocale.translation);
    for (const [path, englishValue] of Object.entries(english)) {
      expect(getPlaceholders(spanish[path])).toEqual(
        getPlaceholders(englishValue),
      );
      expect((spanish[path].match(/\n/g) ?? []).length).toBe(
        (englishValue.match(/\n/g) ?? []).length,
      );
    }
  });
});

describe("release announcement locale strings", () => {
  it("defines the active announcement in every supported language", () => {
    const descriptor = activeReleaseAnnouncement;
    for (const locale of [enLocale, zhLocale, esLocale]) {
      const entries = flattenLocale(locale.translation);
      for (const key of [descriptor.titleKey, descriptor.bodyKey, descriptor.actionKey]) {
        expect(entries[key]?.trim()).toBeTruthy();
      }
    }
    const activeGroup = descriptor.titleKey.split(".")[1];
    for (const locale of [enLocale, zhLocale, esLocale]) {
      expect(Object.keys(locale.translation.releaseAnnouncement)).toEqual([activeGroup]);
    }
  });

  it("keeps localized Button labels aligned with the active catalog", () => {
    const ids = buttonLabelCatalog.map((item) => item.id).sort();
    for (const locale of [enLocale, zhLocale, esLocale]) {
      expect(Object.keys(locale.translation.buttonLabels).sort()).toEqual(ids);
    }
  });

  it("defines the custom icon picker tabs and Button selection copy across all three locales", () => {
    expect(enLocale.translation.advancedCalibration.customIconPresetTab).toBe("Preset");
    expect(enLocale.translation.advancedCalibration.customIconOtherTab).toBe("Generic");
    expect(zhLocale.translation.advancedCalibration.customIconPresetTab).toBe("預設");
    expect(zhLocale.translation.advancedCalibration.customIconOtherTab).toBe("一般");
    expect(esLocale.translation.advancedCalibration.customIconPresetTab).toBe("Predefinidos");
    expect(esLocale.translation.advancedCalibration.customIconOtherTab).toBe("Genéricos");

    for (const locale of [enLocale, zhLocale, esLocale]) {
      const adv = locale.translation.advancedCalibration;
      expect(adv.clearSearch).toBeTruthy();
      expect(adv.duplicateButtonNotice).toContain("{{label}}");
      expect(adv.duplicateButtonHint).toBeTruthy();
      expect(adv.customIconGridCount).toContain("{{visible}}");
      expect(adv.customIconGridCount).toContain("{{total}}");
      expect(adv.gridSubtitle).toContain("1 - 8");
      expect(adv.buttonGridSubtitle).toContain("1 - 8");
      expect(adv.combinedGridSubtitle).toContain("1 - 8");
      expect(adv.gridSheetSubtitle).toContain("1 - 8");
      expect(adv.buttonGridSheetSubtitle).toContain("1 - 8");
      expect(adv.combinedGridSheetSubtitle).toContain("1 - 8");
      expect(adv.decreaseColumns).toBeTruthy();
      expect(adv.increaseColumns).toBeTruthy();
      expect(adv.decreaseRows).toBeTruthy();
      expect(adv.increaseRows).toBeTruthy();
      expect(adv.gridExampleColumns).toBeTruthy();
      expect(adv.gridExampleRows).toBeTruthy();
      expect(adv.gridExampleColumnsCaption).toBeTruthy();
      expect(adv.gridExampleRowsCaption).toBeTruthy();
    }
    expect(enLocale.translation.advancedCalibration.gridSheetTitle).toBe("How to set the grid");
    expect(zhLocale.translation.advancedCalibration.gridSheetTitle).toBe("如何設定格線");
    expect(esLocale.translation.advancedCalibration.gridSheetTitle).toBe("Cómo configurar la cuadrícula");
  });

  it("defines the 1.x to 2.x reset warning copy across English, Traditional Chinese, and Spanish", () => {
    expect(enLocale.translation.resetUpgrade).toMatchObject({
      title: "Set up your layouts again?",
      continueAction: "Continue",
      exitAction: "Exit",
    });
    expect(zhLocale.translation.resetUpgrade).toMatchObject({
      title: "要重新設定版面嗎？",
      continueAction: "繼續",
      exitAction: "離開",
    });
    expect(esLocale.translation.resetUpgrade).toMatchObject({
      title: "¿Volver a configurar los diseños?",
      continueAction: "Continuar",
      exitAction: "Salir",
    });
  });

  it("keeps play-en-US.txt synchronized with the active English announcement body and avoids claiming 1.x layouts survive reset", () => {
    const playNotes = fs
      .readFileSync(path.resolve(__dirname, "../docs/release-notes/play-en-US.txt"), "utf8")
      .replace(/\r\n/g, "\n")
      .trim();
    expect(playNotes).toBe(enLocale.translation.releaseAnnouncement.v2_0.body.trim());

    for (const locale of [enLocale, zhLocale, esLocale]) {
      const launchStrings = [
        locale.translation.home.title,
        locale.translation.home.subtitle,
        locale.translation.landing.previewCaption,
        locale.translation.releaseAnnouncement.v2_0.title,
        locale.translation.releaseAnnouncement.v2_0.body,
        locale.translation.playUpdate.description,
        locale.translation.playUpdate.downloadingDescription,
        locale.translation.playUpdate.failed,
        locale.translation.playUpdate.successDescription,
      ].join("\n");

      expect(launchStrings).not.toMatch(/saved layouts? (are|stay|remain|will be) (safe|preserved|kept|intact)/i);
      expect(launchStrings).not.toMatch(/1\.x layouts? survive/i);
      expect(launchStrings).not.toMatch(/保留.*(舊版|1\.x).*版面/);
      expect(launchStrings).not.toMatch(/diseños guardados.*(a salvo|conserv)/i);
    }
  });
});

describe("customize locale strings", () => {
  it("localizes photo preparation, replacement recovery and the placement diagram", () => {
    for (const { translation: { customize } } of [enLocale, zhLocale, esLocale]) {
      expect(customize.advancedCalibrated).toBeTruthy();
      expect(customize.imagePlacementHelpBody).toMatch(/1024/);
      expect(customize.squareExport).toContain("1024");
      expect(customize.imagePlacementBoundaryHelp).toBeTruthy();
      expect(customize.tryAnother).not.toEqual(customize.keepCurrent);
      expect(customize.preparingPhoto).not.toEqual(customize.preparingPreview);
      expect(customize.replacingPhoto).not.toEqual(customize.replacementFailed);
    }
    expect(enLocale.translation.customize).toMatchObject({
      pickerTitle: "Choose background", chooseImage: "Choose image", resetPosition: "Reset fit",
      chooseAnotherImage: "Change photo", identifiersTab: "Identifiers",
    });
  });

  it("defines Button identifier controls in English, Chinese, and Spanish", () => {
    expect(enLocale.translation.customize.buttonIdentifierContentTitle).toBe(
      "Show on Buttons",
    );
    expect(enLocale.translation.customize).toMatchObject({
      positionRowTitle: "Position",
      appearanceRowTitle: "Appearance",
      positionSummaryTogether: "Together",
      positionSummaryHorizontal: "Horizontal",
      positionSummaryVertical: "Vertical",
      positionSummaryBothAxes: "Both axes",
      buttonsPhotoOnlyNote: "Buttons will show only the photo.",
      fixedSingleCellPlacementNote: "Icons stay centered in single cells.",
      fixedCornerPlacementNote: "This layout uses fixed corner positions.",
    });
    for (const { translation: { customize } } of [enLocale, zhLocale, esLocale]) {
      expect(customize.buttonIdentifierContentTitle).toBeTruthy();
      expect(customize.positionRowTitle).toBeTruthy();
      expect(customize.appearanceRowTitle).toBeTruthy();
      expect(customize.positionSummaryTogether).toBeTruthy();
      expect(customize.positionSummaryApart).toBeTruthy();
      expect(customize.positionSummaryHorizontal).toBeTruthy();
      expect(customize.positionSummaryVertical).toBeTruthy();
      expect(customize.positionSummaryBothAxes).toBeTruthy();
      expect(customize.positionArrangementTitle).toBeTruthy();
      expect(customize.positionArrangementTogether).toBeTruthy();
      expect(customize.positionArrangementApart).toBeTruthy();
      expect(customize.positionSidePadding).toBeTruthy();
      expect(customize.positionScopeWideBoth).toBeTruthy();
      expect(customize.positionScopeBothAxesBoth).toBeTruthy();
      expect(customize.positionScopeBothAxesIcon).toBeTruthy();
      expect(customize.positionScopeWideIcon).toBeTruthy();
      expect(customize.positionScopeTallOnly).toBeTruthy();
      expect(customize.resetHorizontalPosition).toBeTruthy();
      expect(customize.resetSidePadding).toBeTruthy();
      expect(customize.resetVerticalPosition).toBeTruthy();
      expect(customize.buttonsPhotoOnlyNote).toBeTruthy();
      expect(customize.fixedSingleCellPlacementNote).toBeTruthy();
      expect(customize.fixedCornerPlacementNote).toBeTruthy();
    }
    expect(enLocale.translation.customize.buttonIdentifierContentBoth).toBe(
      "Both",
    );
    expect(enLocale.translation.customize.buttonIdentifierContentIcon).toBe(
      "Icon",
    );
    expect(enLocale.translation.customize.buttonIdentifierContentNone).toBe(
      "None",
    );
    expect(enLocale.translation.customize.buttonIdentifierContentBothAccessibility)
      .toBe("Show icon and text");
    expect(enLocale.translation.customize.buttonIdentifierContentIconAccessibility)
      .toBe("Show icon only");
    expect(enLocale.translation.customize.buttonIdentifierContentNoneAccessibility)
      .toBe("Hide icon and text");
    expect(enLocale.translation.customize.buttonIdentifierOpacity).toBe(
      "Label intensity",
    );
    expect(enLocale.translation.customize.horizontalIdentifierPosition).toBe(
      "Horizontal position",
    );
    expect(enLocale.translation.customize.verticalIdentifierPosition).toBe(
      "Vertical position",
    );
    expect(enLocale.translation.customize.positionSummaryApart).toBe("Apart");
    expect(enLocale.translation.customize.positionSidePadding).toBe("Side padding");
    expect(enLocale.translation.customize.positionArrangementTitle).toBe("Arrangement");
    expect(enLocale.translation.customize.buttonAdjustmentImageTab).toBe(
      "Image",
    );
    expect(
      enLocale.translation.customize.buttonIdentifierAppearance,
    ).toBeTruthy();
    expect(
      enLocale.translation.customize.chooseButtonIdentifierColor,
    ).toBeTruthy();
    expect(enLocale.translation.customize.buttonIdentifierIntensity).toBe(
      "Intensity",
    );
    expect(enLocale.translation.customize.buttonIdentifierBackgroundLight).toBe(
      "Light",
    );
    expect(enLocale.translation.customize.buttonIdentifierBackgroundDark).toBe(
      "Dark",
    );
    expect(
      enLocale.translation.customize.buttonIdentifierBackgroundThemeChoice,
    ).toBeTruthy();
    expect(enLocale.translation.customize.buttonAdjustmentHorizontalTab).toBe(
      "Horiz.",
    );
    expect(enLocale.translation.customize.buttonAdjustmentVerticalTab).toBe(
      "Vert.",
    );
    expect(zhLocale.translation.customize.buttonIdentifierContentTitle).toBeTruthy();
    expect(zhLocale.translation.customize.buttonIdentifierContentBoth).toBe("全部");
    expect(zhLocale.translation.customize.buttonIdentifierContentIcon).toBe("圖示");
    expect(zhLocale.translation.customize.buttonIdentifierContentNone).toBe("無");
    expect(zhLocale.translation.customize.buttonIdentifierContentBothAccessibility)
      .toBeTruthy();
    expect(zhLocale.translation.customize.buttonIdentifierContentIconAccessibility)
      .toBeTruthy();
    expect(zhLocale.translation.customize.buttonIdentifierContentNoneAccessibility)
      .toBeTruthy();
    expect(zhLocale.translation.customize.buttonIdentifierOpacity).toBeTruthy();
    expect(
      zhLocale.translation.customize.horizontalIdentifierPosition,
    ).toBeTruthy();
    expect(
      zhLocale.translation.customize.verticalIdentifierPosition,
    ).toBeTruthy();
    expect(zhLocale.translation.customize.buttonAdjustmentImageTab).toBe(
      "圖片",
    );
    expect(
      zhLocale.translation.customize.buttonIdentifierAppearance,
    ).toBeTruthy();
    expect(
      zhLocale.translation.customize.chooseButtonIdentifierColor,
    ).toBeTruthy();
    expect(
      zhLocale.translation.customize.buttonIdentifierIntensity,
    ).toBeTruthy();
    expect(
      zhLocale.translation.customize.buttonIdentifierBackgroundLight,
    ).toBeTruthy();
    expect(
      zhLocale.translation.customize.buttonIdentifierBackgroundDark,
    ).toBeTruthy();
    expect(
      zhLocale.translation.customize.buttonIdentifierBackgroundThemeChoice,
    ).toBeTruthy();
    expect(zhLocale.translation.customize.buttonAdjustmentHorizontalTab).toBe(
      "水平",
    );
    expect(zhLocale.translation.customize.buttonAdjustmentVerticalTab).toBe(
      "垂直",
    );
  });

  it("defines focused Button appearance inspector copy in both locales", () => {
    expect(enLocale.translation.customize.buttonAppearancePreview).toBe(
      "{{label}} appearance preview",
    );
    expect(enLocale.translation.customize.buttonAppearanceOverallPreview).toBe(
      "Preview full layout",
    );
    expect(
      enLocale.translation.customize.buttonAppearanceOverallPreviewHint,
    ).toBeTruthy();
    expect(
      enLocale.translation.customize.buttonAppearanceOverallPreviewClose,
    ).toBe("Close full layout preview");
    expect(enLocale.translation.customize.buttonAppearancePrevious).toBe(
      "Previous Button",
    );
    expect(enLocale.translation.customize.buttonAppearanceNext).toBe(
      "Next Button",
    );
    expect(enLocale.translation.customize.buttonAppearanceUnavailable).toBe(
      "Preview unavailable",
    );
    expect(enLocale.translation.customize.appearanceTabQuick).toBe("Quick");
    expect(enLocale.translation.customize.appearanceTabParts).toBe("Parts");
    expect(enLocale.translation.customize.appearanceFullPreview).toBe(
      "Full preview",
    );
    expect(enLocale.translation.customize.appearanceOpacityHidden).toBe(
      "0% · Hidden",
    );
    expect([enLocale, zhLocale, esLocale].map(locale =>
      locale.translation.customize.appearanceUndo,
    )).toEqual(["Undo", "復原", "Deshacer"]);
    expect(enLocale.translation.customize.appearanceRestoreDefaults).toBe(
      "Restore defaults",
    );
    expect(zhLocale.translation.customize.buttonAppearancePreview).toBe(
      "{{label}} 外觀預覽",
    );
    expect(zhLocale.translation.customize.buttonAppearanceOverallPreview).toBe(
      "預覽完整版面",
    );
    expect(
      zhLocale.translation.customize.buttonAppearanceOverallPreviewHint,
    ).toBeTruthy();
    expect(
      zhLocale.translation.customize.buttonAppearanceOverallPreviewClose,
    ).toBe("關閉完整版面預覽");
    expect(zhLocale.translation.customize.buttonAppearancePrevious).toBe(
      "上一個按鈕",
    );
    expect(zhLocale.translation.customize.buttonAppearanceNext).toBe(
      "下一個按鈕",
    );
    expect(zhLocale.translation.customize.buttonAppearanceUnavailable).toBe(
      "無法顯示預覽",
    );
    expect(zhLocale.translation.customize.appearanceTabQuick).toBe("快速");
    expect(zhLocale.translation.customize.appearanceTabParts).toBe("分區");
    expect(zhLocale.translation.customize.appearanceOpacityHidden).toBe(
      "0% · 已隱藏",
    );
    expect("buttonAppearanceBefore" in enLocale.translation.customize).toBe(
      false,
    );
    expect("buttonAppearanceNew" in enLocale.translation.customize).toBe(false);
    expect("buttonAppearanceBefore" in zhLocale.translation.customize).toBe(
      false,
    );
    expect("buttonAppearanceNew" in zhLocale.translation.customize).toBe(false);
  });

  it("defines target-aware Advanced helper copy in English and Chinese", () => {
    const english = enLocale.translation.advancedCalibration;
    const chinese = zhLocale.translation.advancedCalibration;

    expect(english.buttonSelectionSubtitle).toBeTruthy();
    expect(english.buttonGridSubtitle).toBeTruthy();
    expect(english.buttonConfirmSubtitle).toBeTruthy();
    expect(english.buttonGridSheetSubtitle).toBeTruthy();
    expect(english.buttonPanelHelpBody).toBeTruthy();
    expect(english.buttonPanelHelpGood).toBeTruthy();
    expect(english.buttonPanelHelpBad).toBeTruthy();
    expect(english.snapStrengthTitle).toBe("Snap strength");
    expect(english.snapStrengthLow).toBe("Low");
    expect(english.snapStrengthBalanced).toBe("Balanced");
    expect(english.snapStrengthStrong).toBe("Strong");
    expect(chinese.buttonSelectionSubtitle).toBeTruthy();
    expect(chinese.buttonGridSubtitle).toBeTruthy();
    expect(chinese.buttonConfirmSubtitle).toBeTruthy();
    expect(chinese.buttonGridSheetSubtitle).toBeTruthy();
    expect(chinese.buttonPanelHelpBody).toBeTruthy();
    expect(chinese.buttonPanelHelpGood).toBeTruthy();
    expect(chinese.buttonPanelHelpBad).toBeTruthy();
    expect(chinese.snapStrengthTitle).toBe("吸附強度");
    expect(chinese.snapStrengthLow).toBe("低");
    expect(chinese.snapStrengthBalanced).toBe("平衡");
    expect(chinese.snapStrengthStrong).toBe("強");
    expect(english.customIconDialogTitle).toBeTruthy();
    expect(english.customIconDialogBody).toBeTruthy();
    expect(english.customIconStar).toBe("Star");
    expect(english.customIconZap).toBe("Zap");
    expect(english.customIconSparkles).toBe("Sparkles");
    expect(english.customIconCircle).toBe("Circle");
    expect(english.customIconMusic).toBe("Music");
    expect(english.customIconGamepad).toBe("Gamepad");
    expect(english.customIconGlobe).toBe("Globe");
    expect(english.customIconSliders).toBe("Sliders");
    expect(english).toMatchObject({
      customIconHeart: "Heart",
      customIconBell: "Bell",
      customIconBookmark: "Bookmark",
      customIconBriefcase: "Briefcase",
      customIconCalendar: "Calendar",
      customIconCar: "Car",
      customIconCloud: "Cloud",
      customIconCoffee: "Coffee",
      customIconGift: "Gift",
      customIconKey: "Key",
      customIconLightbulb: "Lightbulb",
      customIconPalette: "Palette",
      customIconRocket: "Rocket",
      customIconFlag: "Flag",
      customIconShoppingBag: "Shopping Bag",
      customIconTimer: "Timer",
    });
    expect(chinese.customIconDialogTitle).toBeTruthy();
    expect(chinese.customIconDialogBody).toBeTruthy();
    expect(chinese.customIconStar).toBeTruthy();
    expect(chinese.customIconZap).toBeTruthy();
    expect(chinese.customIconSparkles).toBeTruthy();
    expect(chinese.customIconCircle).toBeTruthy();
    expect(chinese.customIconMusic).toBeTruthy();
    expect(chinese.customIconGamepad).toBeTruthy();
    expect(chinese.customIconGlobe).toBeTruthy();
    expect(chinese.customIconSliders).toBeTruthy();
    for (const key of [
      "customIconHeart",
      "customIconBell",
      "customIconBookmark",
      "customIconBriefcase",
      "customIconCalendar",
      "customIconCar",
      "customIconCloud",
      "customIconCoffee",
      "customIconGift",
      "customIconKey",
      "customIconLightbulb",
      "customIconPalette",
      "customIconRocket",
      "customIconFlag",
      "customIconShoppingBag",
      "customIconTimer",
    ] as const) {
      expect(chinese[key]).toBeTruthy();
    }
  });
});

describe("combined Advanced locale strings", () => {
  it("defines the same combined-mode keys in both locales", () => {
    expect(enLocale.translation.mode.summary.combined).toBeTruthy();
    expect(zhLocale.translation.mode.summary.combined).toBeTruthy();
    const paths = [
      ["mode", "combined"],
      ["advancedCalibration", "combinedOuterSubtitle"],
      ["setup", "controlsBody"],
      ["setup", "controlsSection"],
      ["setup", "peek"],
      ["setup", "closePeek"],
      ["advancedCalibration", "combinedButtonSelectionSubtitle"],
      ["advancedCalibration", "combinedGridSubtitle"],
      ["advancedCalibration", "combinedConfirmSubtitle"],
      ["advancedCalibration", "combinedGridSheetSubtitle"],
      ["errors", "selectControl"],
      ["errors", "selectCombinedButton"],
      ["errors", "combinedPanelOverlap"],
      ["errors", "invalidCombinedPanels"],
      ["preset", "combinedLabel"],
      ["advancedCalibration", "overlapPill"],
      ["advancedCalibration", "outOfBoundsPill"],
      ["advancedCalibration", "panelOverlapNotice"],
      ["advancedCalibration", "panelOutOfBoundsNotice"],
      ["advancedCalibration", "reviewOutOfBoundsNotice"],
      ["advancedCalibration", "reviewOverlapNotice"],
      ["advancedCalibration", "fixPanel"],
      ["advancedCalibration", "panelHelpAlignedBadge"],
      ["advancedCalibration", "panelHelpAvoidBadge"],
      ["advancedCalibration", "reviewHelpAlignedCaption"],
      ["advancedCalibration", "reviewHelpTooHighBadge"],
      ["advancedCalibration", "reviewHelpTooHighCaption"],
    ] as const;

    for (const [section, key] of paths) {
      const englishSection = (
        enLocale.translation as unknown as Record<
          string,
          Record<string, string>
        >
      )[section];
      const chineseSection = (
        zhLocale.translation as unknown as Record<
          string,
          Record<string, string>
        >
      )[section];
      expect(englishSection[key]).toBeTruthy();
      expect(chineseSection[key]).toBeTruthy();
    }
  });
});

describe("result and Good Lock fallback locale strings", () => {
  it("synchronizes X1-X2 copy and localized Gallery album guidance across all three locales", () => {
    expect(enLocale.translation.export).toMatchObject({
      successTitle: "Exported successfully",
      openGoodLock: "Open Good Lock",
      backHome: "Back home",
      goodLockUnavailableTitle: "Good Lock can’t be opened",
      openSamsungStore: "Galaxy Store",
      openingSamsungStore: "Opening Galaxy Store",
      albumName: "Quick Panel Exports",
    });

    for (const locale of [enLocale, zhLocale, esLocale]) {
      const exp = locale.translation.export;
      expect(exp.successTitle).toBeTruthy();
      expect(exp.openGoodLock).toBeTruthy();
      expect(exp.openingGoodLock).toBeTruthy();
      expect(exp.backHome).toBeTruthy();
      expect(exp.goodLockUnavailableTitle).toBeTruthy();
      expect(exp.goodLockUnavailableDescription).toContain(exp.albumName);
      expect(exp.goodLockUnavailableDescription).toContain("Galaxy Store");
      expect(exp.openSamsungStore).toBe("Galaxy Store");
      expect(exp.openingSamsungStore).toBeTruthy();
      expect(locale.translation.common.close).toBeTruthy();
    }
  });
});
