const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");
const { actions, visible, contains } = require("./actions.cjs");
const { flows } = require("../inventory.ts");
const { diagnose } = require("./device.cjs");
const { fingerprint } = require("./inventory.cjs");

const controlOrder = ["buttonBox", "brightness", "volume", "mediaPlayer"];

// A journey starts at Home. Only the picker, precise calibration coordinates and
// album I/O are substituted. Each Next, selection, reset and export is a real tap.
async function journey(dev, link, locale, colorScheme, flow, kind, steps) {
  const id = flow + "-journey-" + kind;
  const { press, t } = actions(dev, link, locale);
  const hasButtons = flow === "buttons" || flow === "combined";
  const hasControls = flow === "controls" || flow === "combined";
  const scene = { id, route: "/" };
  await link.show(scene, locale, 80000);
  let tree = dev.snapshot();
  async function tap(label, role, expected) {
    press(tree, label, role);
    for (let retry = 0; retry < 9; retry++) {
      await delay(240);
      tree = dev.snapshot();
      if (!expected || contains(tree, expected)) break;
    }
    if (expected) visible(tree, expected);
    steps.push({ tap: label, verified: expected });
  }
  const confirm = t("common.confirm");
  const next = t("advancedCalibration.next");
  const picker = t("calibration.chooseFromAlbum");
  const choose = t("customize.pickerTitle");
  const importTitle = t("calibration.importTitle");
  const entry = kind === "new" ? importTitle : choose;
  visible(tree, t("landing.startCustomizing"));
  await tap(t("landing.startCustomizing"), "button", t("mode.title"));
  if (kind === "new" && flow !== "controls") {
    await tap(t(flow === "buttons" ? "mode.previous" : "mode.next"), "button", t("mode." + flow));
  }
  visible(tree, t("mode." + flow));
  if (kind === "new") {
    await tap(t("mode.help"), "button", t("mode.helpTitle"));
    dev.guard();
    dev.agent("back");
    await delay(600);
    tree = dev.snapshot();
    visible(tree, t("mode." + flow));
    visible(tree, t("mode.continue"));
    assert.ok(!contains(tree, t("mode.helpTitle")));
    steps.push({ back: "Help", verified: t("mode." + flow) });
  }
  visible(tree, t(kind === "new" ? "mode.setup" : "mode.saved"));
  await tap(t("mode.continue"), "button", entry);
  if (kind === "new") {
    await tap(picker, "button", t("calibration.reImport"));
    const selection = t("advancedCalibration.buttonSearchPlaceholder");
    const grid = t("advancedCalibration.gridControlsTitle");
    await tap(next, "button", hasControls ? t("advancedCalibration.panelSelectionTitle") : selection);
    if (hasControls) await tap(next, "button", hasButtons ? selection : grid);
    if (hasButtons) {
      for (const label of ["wi-fi", "bluetooth"]) {
        await tap(t("buttonLabels." + label), "checkbox", selection);
        const selected = tree
          .split("\n")
          .find((line) => line.includes("[checkbox]") && contains(line, t("buttonLabels." + label)));
        assert.ok(selected?.includes("[checked]"), "Expected a checked " + label);
      }
      await tap(next, "button", grid);
    }
    const order = [
      ...(hasControls ? controlOrder.map((key) => t("panels." + key)) : []),
      ...(hasButtons ? [t("buttonLabels.wi-fi"), t("buttonLabels.bluetooth")] : []),
    ];
    for (const panel of order) {
      await tap(next, "button", t("advancedCalibration.panelSubtitle", panel));
      visible(tree, t("advancedCalibration.snapStrengthTitle"));
    }
    await tap(next, "button", confirm);
    await tap(confirm, "button", choose);
  }
  const entryState = await link.wait((s) => s.pathname === "/customize" && s.step === "imageSelection");
  assert.equal(entryState.selectedAdvancedTarget, flow);
  assert.equal(entryState.locale, locale, "Journey locale mismatch");
  assert.equal(entryState.colorScheme, colorScheme, "Journey color scheme mismatch");
  if (kind === "saved") {
    await tap(t("customize.recalibrate"), undefined, importTitle);
    const recalibrated = await link.wait(
      (s) => s.pathname === "/advanced-calibration",
    );
    assert.equal(recalibrated.colorScheme, colorScheme, "Journey color scheme mismatch");
    return { id, locale, colorScheme, steps, route: recalibrated.pathname };
  }
  await tap(picker, "button", "quick-panel-preview-stage");
  const positioned = await link.wait((s) => s.step === "adjustBackground" && s.transform);
  if (hasButtons) {
    await tap(t("customize.buttonIdentifierContentIconAccessibility"), undefined, t("customize.exportPngs"));
    await tap(t("customize.buttonIdentifierContentBothAccessibility"), undefined, t("customize.exportPngs"));
  }
  await tap(t("customize.resetPosition"), "button", t("customize.exportPngs"));
  await link.wait((s) => s.transform && s.transform.scale !== positioned.transform.scale);
  await tap(t("customize.exportPngs"), "button");
  const result = await link.wait((s) => s.pathname === "/result" && s.elapsed >= 650, 30000);
  visible(dev.snapshot(), t("export.successTitle"));
  const expected = [
    ...(flow !== "buttons" ? ["buttonBox", "mediaPlayer", "brightness", "volume"] : []),
    ...(hasButtons ? ["button-1", "button-2"] : []),
  ];
  assert.equal(result.locale, locale, "Journey locale mismatch");
  assert.equal(result.colorScheme, colorScheme, "Journey color scheme mismatch");
  assert.deepEqual(result.exports, expected);
  assert.deepEqual(result.order, expected);
  assert.equal(result.lastExportedAdvancedTarget, flow);
  return { id, locale, colorScheme, steps, route: result.pathname, exports: result.exports };
}

async function journeys(dev, link, dir, { locale, colorScheme, flow: selected, diagnose: diagnostics, retries, resume }) {
  const file = path.join(dir, "journeys.json");
  const meta = path.join(dir, "journey-source.json");
  const input = { locale, colorScheme, flow: selected ?? "all", source: fingerprint() };
  if (resume) assert.deepEqual(JSON.parse(fs.readFileSync(meta)), input, "Journey inputs changed");
  else fs.writeFileSync(meta, JSON.stringify(input, null, 2));
  const results = resume ? JSON.parse(fs.readFileSync(file)) : [];
  function save() {
    fs.writeFileSync(file + ".tmp", JSON.stringify(results, null, 2));
    fs.renameSync(file + ".tmp", file);
  }
  save();
  for (const flow of flows.filter((item) => !selected || item === selected)) {
    for (const kind of ["new", "saved"]) {
      const id = flow + "-journey-" + kind;
      const previous = results.findIndex((outcome) => outcome.id === id);
      if (previous !== -1 && !results[previous].error) continue;
      const index = previous === -1 ? results.length : previous;
      for (let attempt = 0; attempt <= Number(retries); attempt++) {
        const steps = [];
        try {
          const verified = await journey(dev, link, locale, colorScheme, flow, kind, steps);
          console.log("Journey verified", verified.id, steps.length, "taps");
          results[index] = verified;
          break;
        } catch (error) {
          console.error("Journey failed", flow, kind, steps.at(-1), error.message.slice(0, 300));
          results[index] = { id, steps, error: error.message.slice(0, 400) };
          save();
          if (error.message.includes("not in focus") || !link.connected()) throw error;
          if (diagnostics)
            diagnose(dir, flow + "-" + kind, attempt, error.message.slice(0, 400), dev.snapshot());
        }
      }
      save();
    }
  }
  if (!results.length || results.some((item) => item.error)) throw new Error("Incomplete journeys");
}
module.exports = { journeys };
