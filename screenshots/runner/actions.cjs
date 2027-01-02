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
function hasOverlapPill(tree, t) {
  // The English scene ID and the header message also contain "overlap".
  return tree.includes(`[text] ${JSON.stringify(t("advancedCalibration.overlapPill"))}`);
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
  if (scene.route === "/advanced-calibration" && !scene.inventory.startsWith("O")) {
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
    if (scene.empty) {
      if (scene.error) {
        visible(tree, t("errors.selectAdvancedButton"));
        assert.ok(!contains(tree, t("advancedCalibration.noButtonsSelected")));
      } else {
        visible(tree, t("advancedCalibration.noButtonsSelected"));
        assert.ok(!contains(tree, t("errors.selectAdvancedButton")));
      }
    }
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
    visible(tree, t("common.cancel"));
    visible(tree, t("common.confirm"));
    if (scene.seeds?.isHexEditing) {
      const partKey = scene.seeds.activeTab === "parts"
        ? {
            circle: "customize.appearanceCircleColor",
            icon: "customize.appearanceIconColor",
            label: "customize.appearanceLabelColor",
          }[scene.seeds.selectedPart ?? "circle"]
        : "customize.appearanceIconColor";
      visible(tree, t(partKey));
      visible(tree, scene.seeds.hexError ? t("customize.appearanceHexInvalid") : t("customize.appearanceHexHelper"));
      assert.ok(!contains(tree, t("customize.appearanceRestoreDefaults")));
    } else {
      visible(tree, t("customize.appearanceRowTitle"));
      visible(tree, t("customize.appearanceAllButtons"));
      if (scene.interaction === "restore") {
        visible(tree, t("customize.appearanceDefaultsRestored"));
        visible(tree, t("customize.appearanceUndo"));
        visible(tree, "70%");
        assert.ok(!tree.split("\n").some(line =>
          line.includes("[button]") && contains(line, t("customize.appearanceRestoreDefaults"))));
      } else {
        visible(tree, t("customize.appearanceRestoreDefaults"));
      }
      if (scene.id.endsWith("-mixed") || ["match", "adjust-match"].includes(scene.interaction)) {
        if (!scene.seeds?.appearanceWidth) visible(tree, t("customize.appearanceCustomInParts"));
        if (scene.interaction === "match") {
          visible(tree, t("customize.appearanceMatchBack"));
          visible(tree, t("customize.appearanceSetOpacity"));
        } else if (scene.interaction === "adjust-match") {
          visible(tree, "70%");
        } else {
          visible(tree, t("customize.appearanceOpacityByPart"));
          for (const value of ["82%", "100%", "95%"]) visible(tree, value);
        }
      }
      if (scene.shape === "unavailable") {
        visible(tree, t("customize.buttonAppearanceUnavailable"));
        visible(tree, t("customize.buttonAppearanceUnavailableHint"));
        assert.ok(!contains(tree, t("customize.appearanceFullPreview")));
      } else {
        visible(tree, t("customize.appearanceFullPreview"));
      }
      if (scene.seeds?.appearanceWidth) {
        visible(tree, t("customize.appearanceOpacityAllParts"));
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
    scene.inventory !== "O05" && scene.inventory !== "O11"
  ) {
    const panel = scene.phase.startsWith("button-")
      ? labelForButton(scene.phase, t)
      : t("panels." + scene.phase);
    visible(tree, t("setup.alignmentTitle", panel));
    const instruction = t("advancedCalibration.panelSubtitle");
    if (scene.interaction === "check-overlap") {
      const other = scene.flow === "controls" ? t("panels.buttonBox") : t("buttonLabels.wi-fi");
      visible(tree, t("advancedCalibration.panelOverlapNotice", panel, other));
      assert.ok(!contains(tree, instruction), "Overlap should replace the instruction");
    } else {
      visible(tree, instruction);
    }
  }
  if (scene.id === "combined-wifi-default") {
    assert.ok(!hasOverlapPill(tree, t));
    visible(tree, t("advancedCalibration.next"));
  }
  if (scene.id.endsWith("-overlap")) {
    assert.ok(hasOverlapPill(tree, t), "Missing overlap pill");
    visible(tree, t("advancedCalibration.snapStrengthTitle"));
  }
  if (scene.interaction === "other") visible(tree, t("advancedCalibration.customIconStar"));
  if (scene.interaction?.startsWith("export")) {
    assert.equal(state.pathname, "/result");
    assert.deepEqual(state.exports, state.order);
    assert.ok(state.exports.length > 0);
    if (scene.inventory === "R01") {
      visible(tree, t("export.openGoodLock"));
      visible(tree, t("export.backHome"));
      if (scene.interaction === "export-scroll") {
        visible(tree, String(state.exports.length).padStart(2, "0"));
      } else {
        visible(tree, "01");
      }
    }
    if (scene.inventory === "O14") {
      visible(tree, t("export.goodLockUnavailableTitle"));
      const body = t("export.goodLockUnavailableDescription");
      visible(tree, body.length > 34 ? body.slice(0, 34).trim() : body);
      visible(tree, t("common.close"));
      visible(
        tree,
        t(
          scene.seeds?.isOpeningSamsungStore
            ? "export.openingSamsungStore"
            : "export.openSamsungStore",
        ),
      );
    }
  }
  if (
    scene.image &&
    scene.loading !== "preview" &&
    !scene.interaction?.startsWith("export") &&
    !scene.seeds?.isAppearanceDialogOpen &&
    !scene.seeds?.isPositionSheetOpen &&
    !scene.seeds?.isHelpOpen &&
    !scene.exportFailureKind &&
    scene.expect !== "customize.replacementFailed"
  ) {
    visible(tree, "quick-panel-preview-stage");
    for (const panel of state.order) visible(tree, "panel-slice-" + panel);
  }
  if (scene.phase === "confirm" && scene.inventory !== "O06") {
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
      visible(tree, (scene.settings?.buttonPanelOpacity ?? 60) + "%");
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
  if (scene.loading === "export") {
    assert.ok(state.isExporting);
    visible(tree, t("export.progressTitle"));
    visible(tree, t("mode." + scene.flow));
    visible(tree, t("export.creatingImages"));
    const keepOpen = t("export.keepAppOpen");
    visible(tree, keepOpen.length > 34 ? keepOpen.slice(0, 34).trim() : keepOpen);
    if (state.exportProgress) {
      visible(
        tree,
        t("export.progressCount")
          .replace("{{completed}}", String(scene.exportPhase === "saving" ? state.exportProgress.total : state.exportProgress.completed))
          .replace("{{total}}", String(state.exportProgress.total)),
      );
    }
  }
  if (scene.exportFailureKind) {
    const bodyKeys = {
      capture: "export.captureFailedBody",
      permissionDenied: "export.permissionDeniedBody",
      galleryWrite: "export.galleryWriteNoneBody",
      galleryPartialWrite: "export.galleryPartialBody",
    };
    const body = t(bodyKeys[scene.exportFailureKind]);
    visible(tree, body.length > 34 ? body.slice(0, 34).trim() : body);
    visible(tree, t("common.close"));
    visible(tree, t("export.tryAgain"));
  }
}
function actions(device, bridge, locale, settle = delay) {
  const t = translate(locale);
  const press = (tree, label, role) => {
    // Compose can expose a button's label on its group or a sibling text node.
    const lines = tree.split("\n");
    const matches = lines.map((line, i) => {
      if (role !== "button" || !line.trimEnd().endsWith("[button]")) return line;
      const previous = lines[i - 1];
      const indent = line.search(/\S/);
      const sibling = previous?.includes("[text]") && previous.search(/\S/) === indent;
      const parent = lines[i - (sibling ? 2 : 1)];
      if (!parent?.includes("[group]") || parent.search(/\S/) >= indent) return line;
      return [line, parent, sibling ? previous : ""].join(" ");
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
    await settle(800);
  };
  async function fill(tree, text) {
    const field = (snapshot) => snapshot.split("\n").find((entry) =>
      entry.includes("@e") && entry.includes("[text-field]") && !entry.includes("[covered]"));
    const input = field(tree);
    if (!input) throw new Error("No actionable text-field");
    if (!input.includes("[focused]")) {
      device.guard();
      device.agent("press", input.match(/@e\d+/)[0]);
      await bridge.wait((s) => s.keyboard, 4500);
    }
    if (!field(device.snapshot())?.includes("[focused]")) throw new Error("Search lost focus");
    device.guard();
    device.agent("type", text);
    await settle(450);
    if (!field(device.snapshot())?.includes(JSON.stringify(text))) throw new Error("Incomplete search input");
  }
  async function interact(scene, tree) {
    if (scene.seeds?.appearanceWidth === 320) {
      // The top controls and the slider occupy different viewports.
      const checkTop = snapshot => {
        visible(snapshot, t("customize.appearanceTabQuick"));
        visible(snapshot, t("customize.appearanceTabParts"));
        visible(snapshot, t("customize.appearanceCustomInParts"));
      };
      checkTop(tree);
      // Scroll the stacked picker from its left gutter, outside the gesture regions.
      const scrollToOpacity = async () => {
        await swipe(132, 1590, 132, 668);
        return device.snapshot();
      };
      await performInteraction(scene, await scrollToOpacity());
      const changed = device.snapshot();
      visible(changed, "70%");
      press(changed, t("customize.appearanceUndo"), "button");
      await delay(500);
      const reverted = await scrollToOpacity();
      for (const value of ["82%", "100%", "95%"]) visible(reverted, value);
      await swipe(132, 668, 132, 1590);
      checkTop(device.snapshot());
      tree = await scrollToOpacity();
    }
    await performInteraction(scene, tree);
  }
  async function performInteraction(scene, tree) {
    switch (scene.interaction) {
      case "check-overlap":
        assert.ok(!hasOverlapPill(tree, t), "Premature overlap warning");
        visible(tree, t("advancedCalibration.panelSubtitle"));
        press(tree, t("advancedCalibration.next"), "button");
        break;
      case "restore":
        press(tree, t("customize.appearanceRestoreDefaults"), "button");
        break;
      case "match":
      case "adjust-match":
        press(tree, t("customize.appearanceMatchOpacity"), "button");
        await delay(450);
        if (scene.interaction === "adjust-match") {
          const pending = device.snapshot();
          visible(pending, t("customize.appearanceMixed"));
          const line = pending.split("\n").find(l =>
            l.includes("[seekbar]") && contains(l, t("customize.appearanceSetOpacity")));
          const ref = line?.match(/@e\d+/)?.[0];
          assert.ok(ref, "Missing pending slider");
          const { node } = JSON.parse(device.agent("get", "attrs", ref, "--json")).data;
          assert.equal(node.identifier, "appearance-opacity-slider");
          assert.ok(node.hittable && node.visibleToUser);
          // The 48 dp target has 12 dp of padding on each end.
          const { x, y, width, height } = node.rect;
          const left = x + height / 4;
          const at70 = left + 0.7 * (width - height / 2);
          device.guard();
          device.agent("press", String(Math.round(at70)), String(Math.round(y + height / 2)));
        }
        break;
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
        if (scene.interaction === "export-scroll") {
          await swipe(540, 1600, 540, 500);
          if (scene.flow === "combined") await swipe(540, 1600, 540, 500);
        }
        break;
    }
    await delay(470);
  }
  return { press, fill, swipe, t, interact };
}
module.exports = { actions, checkScene, translate, visible, contains, labelForButton };
