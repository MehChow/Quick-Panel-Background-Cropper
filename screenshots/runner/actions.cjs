const { setTimeout: delay } = require("node:timers/promises");
const assert = require("node:assert/strict");

function translate(locale) {
  const strings = require("../../i18next/locales/" + locale + ".ts").default.translation;
  return (key, panel = strings.panels.buttonBox, other = strings.buttonLabels["wi-fi"]) => {
    const text = key.split(".").reduce((node, k) => node?.[k], strings);
    if (typeof text !== "string") throw new Error("Missing " + locale + " translation " + key);
    return text.replace("{{progress}}", "50").replaceAll("{{panel}}", panel).replaceAll("{{other}}", other).trim();
  };
}
function normalize(text) {
  return text.toLowerCase().replace(/[\s\\…"“”'’.,!?¿¡\-:]/gu, "");
}
function contains(tree, text) {
  return normalize(tree).includes(normalize(text));
}
function visible(tree, text) {
  if (!contains(tree, text)) throw new Error("Missing visible " + text);
}
function labelForButton(phase, t) {
  const label = ["wi-fi", "bluetooth", "Shazam", "quick-share", "mobile-data"][
    Number(phase.split("-")[1]) - 1
  ];
  return label === "Shazam" ? label : t("buttonLabels." + label);
}
function checkScene(scene, state, tree, t) {
  assert.equal(state.id, scene.id);
  assert.deepEqual(state.unapplied, []);
  if (/There was a problem loading|Uncaught Error|Render Error|LogBox|Unable to resolve module/.test(tree))
    throw new Error("Development error");
  if (tree.includes("scene-")) visible(tree, "scene-" + scene.id);
  if (scene.expect === "@zoom") {
    visible(tree, "Expanded tutorial");
  } else {
    const fixTarget = scene.flow === "buttons" ? t("buttonLabels.bluetooth") : t("panels.mediaPlayer");
    const labels = {
      "@wifi": t("buttonLabels.wi-fi"),
      "@query": "Wi",
      "@duplicate": "Shazam",
      "@custom": "Aurora",
      "@fix": t("advancedCalibration.fixPanel", fixTarget),
    };
    const expected =
      scene.expect === "@button" ? labelForButton(scene.phase, t) : (labels[scene.expect] ?? t(scene.expect));
    visible(tree, expected);
  }
  if (scene.route === "/advanced-calibration" && !scene.inventory.startsWith("O") && !scene.zoom) {
    visible(tree, t("mode." + scene.flow));
    const total = scene.flow === "combined" ? 7 : 6;
    const step = !scene.phase ? 1 : scene.phase === "outer" ? 2 :
      scene.phase === "buttonSelection" ? 4 : scene.phase.endsWith("Selection") ? 3 :
      scene.phase === "grid" ? total - 2 : scene.phase === "confirm" ? total : total - 1;
    visible(tree, t("setup.step").replace("{{current}}", step).replace("{{total}}", total));
    if (scene.expect === "setup.failed") {
      visible(tree, t("setup.retry"));
      visible(tree, t("calibration.chooseFromAlbum"));
    }
  }
  if (scene.inventory === "A03") {
    visible(tree, t("setup.peek"));
    visible(tree, t("errors.selectControl"));
    for (const panel of ["buttonBox", "brightness", "volume", "mediaPlayer"]) visible(tree, t("panels." + panel));
  }
  if (scene.inventory === "A04") {
    visible(tree, t("setup.peek"));
    if (scene.empty) visible(tree, t("errors.selectAdvancedButton"));
    if (scene.id.endsWith("-duplicate")) visible(tree, t("advancedCalibration.duplicateButtonHint"));
  }
  if (scene.inventory === "O10") {
    visible(tree, t("advancedCalibration.customIconDialogTitle"));
    visible(tree, t("advancedCalibration.customIconPresetTab"));
    visible(tree, t("advancedCalibration.customIconOtherTab"));
    if (scene.interaction === "other") visible(tree, t("advancedCalibration.customIconMusic"));
  }
  if (scene.inventory === "A05") {
    visible(tree, t("mode.help"));
    visible(tree, t("advancedCalibration.columns"));
    visible(tree, t("advancedCalibration.rows"));
    visible(tree, t("advancedCalibration.decreaseColumns"));
    visible(tree, t("advancedCalibration.increaseColumns"));
    visible(tree, t("advancedCalibration.decreaseRows"));
    visible(tree, t("advancedCalibration.increaseRows"));
  }
  if (scene.inventory === "O04") {
    visible(tree, t("advancedCalibration.gridSheetTitle"));
    visible(tree, t("advancedCalibration.gridExampleColumns"));
    visible(tree, t("advancedCalibration.gridExampleRows"));
    visible(tree, t("mode.gotIt"));
  }
  if (scene.inventory === "O03") {
    visible(tree, t("setup.good"));
    visible(tree, t("setup.avoid"));
    visible(tree, t("mode.gotIt"));
  }
  if (scene.inventory === "O05") {
    visible(tree, t("advancedCalibration.panelHelpTitle"));
    visible(tree, t("advancedCalibration.panelHelpAlignedBadge"));
    visible(tree, t("advancedCalibration.panelHelpAvoidBadge"));
    visible(tree, t("mode.gotIt"));
  }
  if (scene.inventory === "O06") {
    visible(tree, t("advancedCalibration.reviewHelpTitle"));
    visible(tree, t("advancedCalibration.panelHelpAlignedBadge"));
    visible(tree, t("advancedCalibration.reviewHelpTooHighBadge"));
    visible(tree, t("mode.gotIt"));
  }
  if (scene.inventory === "O11") {
    visible(tree, t("setup.stay"));
    visible(tree, t("advancedCalibration.leaveConfirm"));
  }
  if (scene.route === "/select-mode") {
    if (scene.inventory === "O02") {
      for (const key of ["controls","buttons","combined","recommended","note","gotIt"]) visible(tree, t("mode." + key));
    } else {
      visible(tree, t(scene.saved ? "mode.saved" : "mode.setup"));
      visible(tree, t("mode.continue"));
    }
  }
  if (scene.interaction === "keyboard") assert.ok(state.keyboard, "Keyboard did not open");
  else assert.ok(!state.keyboard, "Unexpected keyboard");
  if (scene.inventory === "O12") {
    visible(tree, t("customize.appearanceRowTitle"));
    visible(tree, t("customize.appearanceAllButtons"));
    visible(tree, t("customize.appearanceRestoreDefaults"));
    visible(tree, t("common.cancel"));
    visible(tree, t("common.confirm"));
    if (scene.shape === "unavailable") {
      visible(tree, t("customize.buttonAppearanceUnavailable"));
      visible(tree, t("customize.buttonAppearanceUnavailableHint"));
      assert.ok(!contains(tree, t("customize.appearanceFullPreview")));
    } else {
      visible(tree, t("customize.appearanceFullPreview"));
    }
    if (scene.seeds?.isHexEditing) {
      visible(tree, scene.seeds.hexError ? t("customize.appearanceHexInvalid") : t("customize.appearanceHexHelper"));
    } else {
      visible(tree, t("customize.appearanceTabQuick"));
      visible(tree, t("customize.appearanceTabParts"));
      if (scene.id.endsWith("-transparent")) {
        visible(tree, t("customize.appearanceOpacityHidden"));
        visible(tree, t("customize.appearanceCircleHiddenHint"));
      }
      if (scene.id.endsWith("-icon-only")) {
        visible(tree, t("customize.appearancePartCircle"));
        visible(tree, t("customize.appearancePartIcon"));
        const hasLabelTab = tree
          .split("\n")
          .some((line) => line.includes("[tab]") && contains(line, t("customize.appearancePartLabel")));
        assert.ok(!hasLabelTab);
      }
    }
  }
  if (scene.inventory === "O13") {
    visible(tree, t("customize.appearanceFullPreview"));
    visible(tree, t("customize.appearanceFullPreviewSubtitle"));
    visible(tree, t("customize.appearanceFullPreviewNote"));
    visible(tree, t("customize.appearanceBackToSheet"));
  }
  if (scene.id.endsWith("-horizontal")) visible(tree, "12%");
  if (scene.id.endsWith("-vertical")) visible(tree, "30%");
  if (scene.inventory === "C05" || scene.inventory === "C06") {
    visible(tree, t("customize.positionRowTitle"));
    visible(tree, t("common.cancel"));
    visible(tree, t("common.confirm"));
    if (scene.settings?.buttonIdentifierContentMode === "icon" || scene.shape === "tall-only") {
      assert.ok(!contains(tree, t("customize.positionArrangementTitle")));
    } else {
      visible(tree, t("customize.positionArrangementTitle"));
      visible(tree, t("customize.positionArrangementTogether"));
      visible(tree, t("customize.positionArrangementApart"));
    }
    if (scene.shape === "tall-only") {
      assert.ok(!contains(tree, t("customize.horizontalIdentifierPosition")));
      assert.ok(!contains(tree, t("customize.positionSidePadding")));
    }
    if (scene.shape === "vertical") {
      visible(tree, t("customize.verticalIdentifierPosition"));
    }
  }
  if (
    scene.phase &&
    /^(button-\d+|brightness|volume|mediaPlayer|buttonBox)$/.test(scene.phase) &&
    !scene.zoom &&
    scene.inventory !== "O05" && scene.inventory !== "O11"
  ) {
    const panel = scene.phase.startsWith("button-")
      ? labelForButton(scene.phase, t)
      : t("panels." + scene.phase);
    visible(tree, t("setup.alignmentTitle", panel));
    visible(tree, t("advancedCalibration.panelSubtitle"));
  }
  if (scene.id.endsWith("-overlap")) {
    visible(tree, t("advancedCalibration.overlapPill"));
    visible(tree, t("advancedCalibration.snapStrengthTitle"));
  }
  if (scene.interaction === "other") visible(tree, t("advancedCalibration.customIconStar"));
  if (scene.interaction?.startsWith("export")) {
    assert.equal(state.pathname, "/result");
    assert.deepEqual(state.exports, state.order);
    assert.ok(state.exports.length > 0);
  }
  if (
    scene.image &&
    scene.loading !== "preview" &&
    !scene.interaction?.startsWith("export") &&
    !scene.seeds?.isAppearanceDialogOpen &&
    !scene.seeds?.isPositionSheetOpen &&
    !scene.seeds?.isHelpOpen &&
    scene.expect !== "customize.replacementFailed"
  ) {
    visible(tree, "quick-panel-preview-stage");
    for (const panel of state.order) visible(tree, "panel-slice-" + panel);
  }
  if (scene.phase === "confirm" && !scene.zoom && scene.inventory !== "O06") {
    if (scene.flow !== "buttons") visible(tree, t("panels.mediaPlayer"));
    if (scene.flow !== "controls") visible(tree, "Shazam");
  }
  if (scene.inventory === "A10" || scene.inventory?.match(/^A0[6-9]$/))
    visible(tree, t("advancedCalibration.snapStrengthTitle"));
  if (scene.expect === "customize.replacementFailed") {
    visible(tree, t("customize.keepCurrent"));
    visible(tree, t("customize.tryAnother"));
  }
  if (scene.expect === "customize.pickerTitle") {
    visible(tree, t("customize.chooseImage"));
    visible(tree, t("customize.recalibrate"));
    visible(tree, t("mode." + scene.flow));
  }
  if (scene.inventory === "C02" || scene.inventory === "C03") {
    for (const key of ["chooseAnotherImage","resetPosition","exportPngs"]) visible(tree, t("customize." + key));
    if (scene.flow === "controls") assert.ok(!contains(tree, t("customize.identifiersTab")));
    else {
      visible(tree, t("customize.identifiersTab"));
      visible(tree, (scene.settings?.buttonPanelOpacity ?? 78) + "%");
    }
  }
  if (scene.inventory === "C04") {
    visible(tree, t("customize.buttonIdentifierContentTitle"));
    visible(tree, t("customize.exportPngs"));
    const hasPositionButton = tree
      .split("\n")
      .some((line) =>
        line.includes("[button]") &&
        contains(line, t("customize.positionRowTitle")) &&
        !contains(line, t("customize.imagePlacementHelpButton")),
      );
    if (scene.settings?.buttonIdentifierContentMode === "none") {
      visible(tree, t("customize.buttonsPhotoOnlyNote"));
      assert.ok(!contains(tree, t("customize.appearanceRowTitle")));
      assert.ok(!hasPositionButton);
    } else if (scene.shape === "single-only") {
      visible(tree, t("customize.fixedSingleCellPlacementNote"));
      visible(tree, t("customize.appearanceRowTitle"));
      assert.ok(!hasPositionButton);
    } else if (scene.shape === "corner-only") {
      visible(tree, t("customize.fixedCornerPlacementNote"));
      visible(tree, t("customize.appearanceRowTitle"));
      assert.ok(!hasPositionButton);
    } else {
      visible(tree, t("customize.positionRowTitle"));
      visible(tree, t("customize.appearanceRowTitle"));
    }
  }
  if (scene.loading === "export") assert.ok(state.isExporting);
}
function actions(device, bridge, locale) {
  const t = translate(locale);
  const press = (tree, label, role) => {
    // Compose can expose the label on a parent group and the action on its sole button.
    const lines = tree.split("\n");
    const matches = lines.map((line, i) => {
      const parent = lines[i - 1];
      if (role === "button" && line.trimEnd().endsWith("[button]") &&
          parent?.includes("[group]") && parent.search(/\S/) < line.search(/\S/)) {
        return line + " " + parent;
      }
      return line;
    }).filter(
        (line) =>
          line.includes("@e") &&
          (!role || line.includes("[" + role + "]")) &&
          (!label || contains(line, label)) &&
          !line.includes("[covered]"),
      );
    const match = matches.findLast((line) => line.includes('"' + label + '"')) ?? matches.at(-1);
    if (!match) throw new Error("No actionable target: " + (label || role));
    device.guard();
    device.agent("press", match.match(/@e\d+/)[0]);
  };
  const swipe = async (...coords) => {
    device.guard();
    device.agent("swipe", ...coords.map(String));
    await delay(800);
  };
  const fill = (tree, text) => {
    const line = tree
      .split("\n")
      .find((entry) => entry.includes("@e") && entry.includes("[text-field]") && !entry.includes("[covered]"));
    if (!line) throw new Error("No actionable text-field");
    device.guard();
    device.agent("fill", line.match(/@e\d+/)[0], text);
  };
  async function interact(scene, tree) {
    switch (scene.interaction) {
      case "keyboard":
        press(tree, "", "text-field");
        await bridge.wait((s) => s.keyboard, 4500);
        break;
      case "preview":
        press(tree, t("setup.peek"), "button");
        break;
      case "other":
        press(tree, t("advancedCalibration.customIconOtherTab"));
        break;
      case "intensity":
        press(tree, t("customize.buttonIdentifierIntensity"));
        break;
      case "horizontal":
        press(tree, t("customize.horizontalIdentifierPosition"));
        break;
      case "vertical":
        press(tree, t("customize.buttonAdjustmentVerticalTab"));
        break;
      case "scroll":
        await swipe(545, 1880, 545, 730);
        break;
      case "carousel":
        await swipe(830, 1030, 260, 1030);
        break;
      case "recalibrate":
        press(tree, t("customize.recalibrate"));
        await bridge.wait(
          (s) => s.pathname === "/advanced-calibration",
        );
        break;
      case "export":
      case "export-scroll":
        press(tree, t("customize.exportPngs"), "button");
        await bridge.wait((s) => s.pathname === "/result" && s.elapsed > 650, 25000);
        if (scene.interaction === "export-scroll") await swipe(400, 1450, 400, 480);
        break;
    }
    await delay(470);
  }
  return { press, fill, swipe, t, interact };
}
module.exports = { actions, checkScene, translate, visible, contains, labelForButton };
