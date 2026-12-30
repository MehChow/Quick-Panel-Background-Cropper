const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const timers = require("node:timers/promises");
const { actions, visible, contains } = require("./actions.cjs");
const { flows } = require("../inventory.ts");
const { diagnose } = require("./device.cjs");
const inventory = require("./inventory.cjs");

const controlOrder = ["buttonBox", "brightness", "volume", "mediaPlayer"];
const selectedControls = ["buttonBox", "brightness", "mediaPlayer"];

const now = () => Math.round(performance.now());

// Keep device calls synchronous. Time waits through settlement, including failures.
function timedAttempt(device, bridge, retryMs) {
  const started = now();
  const timing = { inputMs: 0, snapshotMs: 0, readinessMs: 0, retryMs };
  const measure = (phase, fn) => (...args) => {
    const start = now();
    try {
      return fn(...args);
    } finally {
      timing[phase] += now() - start;
    }
  };
  const wait = (phase, fn) => async (...args) => {
    const start = now();
    try {
      return await fn(...args);
    } finally {
      timing[phase] += now() - start;
    }
  };
  return {
    dev: {
      guard: measure("inputMs", device.guard),
      agent: measure("inputMs", device.agent),
      snapshot: measure("snapshotMs", device.snapshot),
    },
    link: {
      show: wait("readinessMs", bridge.show),
      wait: wait("readinessMs", bridge.wait),
    },
    delay: wait("readinessMs", timers.setTimeout),
    retryDelay: wait("retryMs", timers.setTimeout),
    report: () => ({ elapsedMs: retryMs + now() - started, ...timing }),
  };
}

// A journey starts at Home. Only the picker, precise calibration coordinates and
// album I/O are substituted. Each Next, selection, reset and export is a real tap.
async function journey({ dev, link, delay, retryDelay }, locale, colorScheme, flow, kind, steps) {
  const id = flow + "-journey-" + kind;
  const { press, fill, swipe, t } = actions(dev, link, locale, delay);
  // Uppercase ASCII bypasses phonetic composition without changing the system IME.
  const customLabel = "SHAZAM";
  const hasButtons = flow === "buttons" || flow === "combined";
  const hasControls = flow === "controls" || flow === "combined";
  const scene = { id, route: "/" };
  await link.show(scene, locale, 80000);
  let tree = dev.snapshot();
  async function tap(label, role, expected) {
    press(tree, label, role);
    for (let retry = 0; retry < 9; retry++) {
      await (retry ? retryDelay : delay)(240);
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
  const importTitle = t("setup.importTitle");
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
    if (flow === "controls") {
      await tap(t("advancedCalibration.back"), "button", t("mode.title"));
      visible(tree, t("mode.controls"));
      await tap(t("mode.continue"), "button", importTitle);
    }
    await tap(picker, "button", t("calibration.reImport"));
    const selection = t("advancedCalibration.buttonSearchPlaceholder");
    const grid = t("setup.gridTitle");
    await tap(next, "button", hasControls ? t("setup.controlsSection") : selection);
    if (hasControls) {
      const initial = await link.wait((s) => s.crop && s.enabledControls?.length === 4);
      const section = t("setup.controlsSection");
      const toggle = (key) => tap(t("panels." + key), undefined, section);
      for (const key of controlOrder) await toggle(key);
      await link.wait((s) => s.enabledControls?.length === 0);
      visible(tree, t("errors.selectControl"));
      // The disabled footer must not advance, even with no actionable Next node.
      dev.guard();
      dev.agent("press", "810", "2100");
      await delay(500);
      tree = dev.snapshot();
      visible(tree, section);
      steps.push({ tap: "Empty selection", verified: section });
      for (const key of selectedControls) await toggle(key);
      const selected = await link.wait((s) => s.enabledControls?.length === selectedControls.length);
      assert.deepEqual(selected.enabledControls, selectedControls);
      assert.deepEqual(selected.crop, initial.crop);
      for (const dismiss of ["image", "backdrop", "Back"]) {
        await tap(t("setup.peek"), "button", t("setup.closePeek"));
        dev.guard();
        if (dismiss === "Back") dev.agent("back");
        else dev.agent("press", dismiss === "image" ? "540" : "40", "1170");
        await delay(550);
        tree = dev.snapshot();
        visible(tree, section);
        assert.ok(!contains(tree, t("setup.closePeek")));
        const current = await link.wait((s) => s.elapsed > selected.elapsed);
        assert.deepEqual(current.enabledControls, selectedControls);
        assert.deepEqual(current.crop, initial.crop);
        steps.push({ dismiss, verified: section });
      }
      await tap(next, "button", hasButtons ? selection : grid);
    } else {
      assert.ok(!contains(tree, t("setup.controlsSection")));
    }
    if (hasButtons) {
      const buttonInitial = await link.wait((s) => s.crop && Array.isArray(s.selectedButtons));
      visible(tree, t("advancedCalibration.noButtonsSelected"));
      assert.ok(!contains(tree, t("errors.selectAdvancedButton")));
      // Disabled Next must not advance with 0 Buttons selected.
      dev.guard();
      dev.agent("press", "810", "2100");
      await delay(500);
      tree = dev.snapshot();
      visible(tree, selection);
      steps.push({ tap: "Empty button selection", verified: selection });
      // Selecting then clearing reveals the empty error in place of the info hint.
      await tap(t("buttonLabels.wi-fi"), "checkbox", selection);
      await tap(t("buttonLabels.wi-fi"), "checkbox", t("errors.selectAdvancedButton"));
      assert.ok(!contains(tree, t("advancedCalibration.noButtonsSelected")));
      steps.push({ tap: "Cleared button selection", verified: t("errors.selectAdvancedButton") });
      for (const label of ["wi-fi", "bluetooth"]) {
        await tap(t("buttonLabels." + label), "checkbox", selection);
        const selected = tree
          .split("\n")
          .find((line) => line.includes("[checkbox]") && contains(line, t("buttonLabels." + label)));
        assert.ok(selected?.includes("[checked]"), "Expected a checked " + label);
      }
      // Search Shazam, open Q5, pick Generic -> Music, cancel via Back -> search & selections survive, keyboard stays closed
      await fill(tree, customLabel);
      tree = dev.snapshot();
      const addShazam = t("advancedCalibration.addCustomButtonLabel").replace("{{label}}", customLabel);
      visible(tree, addShazam);
      await tap(addShazam, "button", t("advancedCalibration.customIconDialogTitle"));
      await link.wait((s) => !s.keyboard, 4500);
      await tap(t("advancedCalibration.customIconOtherTab"), undefined, t("advancedCalibration.customIconMusic"));
      await tap(t("advancedCalibration.customIconMusic"), "button", addShazam);
      dev.guard();
      dev.agent("back");
      await delay(600);
      tree = dev.snapshot();
      assert.ok(!contains(tree, t("advancedCalibration.customIconDialogTitle")));
      visible(tree, addShazam);
      const afterCancel = await link.wait((s) => s.selectedButtons?.length === 2 && !s.keyboard);
      assert.deepEqual(afterCancel.selectedButtons.map((b) => b.label), ["Wi-Fi", "Bluetooth"]);
      steps.push({ back: "Icon picker cancel", verified: addShazam });
      // Reopen Q5, pick Generic -> Music and confirm Add “Shazam” -> keyboard stays closed
      await tap(addShazam, "button", t("advancedCalibration.customIconDialogTitle"));
      await tap(t("advancedCalibration.customIconOtherTab"), undefined, t("advancedCalibration.customIconMusic"));
      await tap(t("advancedCalibration.customIconMusic"), "button", addShazam);
      await tap(addShazam, "button", selection);
      await link.wait((s) => s.selectedButtons?.length === 3 && !s.keyboard, 4500);
      // Select Quick Share and Mobile Data to complete the 5-chip Q1b example
      for (const label of ["quick-share", "mobile-data"]) {
        // Canonical search also works without a locale-specific test keyboard.
        await fill(tree, label === "quick-share" ? "QUICK" : "DATA");
        tree = dev.snapshot();
        await tap(t("buttonLabels." + label), "checkbox", selection);
      }
      const five = await link.wait((s) => s.selectedButtons?.length === 5);
      assert.deepEqual(five.selectedButtons, [
        { id: "button-1", label: "Wi-Fi", customIconId: null },
        { id: "button-2", label: "Bluetooth", customIconId: null },
        { id: "button-3", label: customLabel, customIconId: "music" },
        { id: "button-4", label: "Quick Share", customIconId: null },
        { id: "button-5", label: "Mobile Data", customIconId: null },
      ]);
      // Peek on exact confirmed crop preserves all 5 selections
      await tap(t("setup.peek"), "button", t("setup.closePeek"));
      dev.guard();
      dev.agent("back");
      await delay(550);
      tree = dev.snapshot();
      visible(tree, selection);
      const afterPeek = await link.wait((s) => s.elapsed > five.elapsed);
      assert.deepEqual(afterPeek.crop, buttonInitial.crop);
      assert.deepEqual(afterPeek.selectedButtons, five.selectedButtons);
      steps.push({ dismiss: "Buttons Peek", verified: selection });
      await tap(next, "button", grid);
    }
    // Q6/Q7 grid verification: open Help, dismiss with Back, adjust counts, return from alignment
    await tap(t("mode.help"), "button", t("advancedCalibration.gridSheetTitle"));
    visible(tree, t("advancedCalibration.gridExampleColumns"));
    visible(tree, t("advancedCalibration.gridExampleRows"));
    dev.guard();
    dev.agent("back");
    await delay(550);
    tree = dev.snapshot();
    visible(tree, grid);
    assert.ok(!contains(tree, t("advancedCalibration.gridSheetTitle")));
    steps.push({ back: "Grid help", verified: grid });
    await tap(t("advancedCalibration.increaseRows"), "button", grid);
    const order = [
      ...(hasControls ? selectedControls.map((key) => t("panels." + key)) : []),
      ...(hasButtons ? [
        t("buttonLabels.wi-fi"),
        t("buttonLabels.bluetooth"),
        customLabel,
        t("buttonLabels.quick-share"),
        t("buttonLabels.mobile-data"),
      ] : []),
    ];
    // Advance to first alignment panel then step Back to confirm Q6 restores the grid draft
    await tap(next, "button", t("setup.alignmentTitle", order[0]));
    await tap(t("advancedCalibration.back"), "button", grid);
    steps.push({ tap: "Return from alignment", verified: grid });
    for (const [panelIndex, panel] of order.entries()) {
      await tap(next, "button", t("setup.alignmentTitle", panel));
      visible(tree, t("advancedCalibration.panelSubtitle"));
      visible(tree, t("advancedCalibration.snapStrengthTitle"));
      if (panelIndex === 0) {
        await tap(t("mode.help"), "button", t("advancedCalibration.panelHelpTitle"));
        dev.guard();
        dev.agent("back");
        await delay(550);
        tree = dev.snapshot();
        visible(tree, t("setup.alignmentTitle", panel));
        assert.ok(!contains(tree, t("advancedCalibration.panelHelpTitle")));
        steps.push({ back: "Alignment help", verified: panel });
      }
    }
    await tap(next, "button", confirm);
    await tap(t("mode.help"), "button", t("advancedCalibration.reviewHelpTitle"));
    dev.guard();
    dev.agent("back");
    await delay(550);
    tree = dev.snapshot();
    visible(tree, confirm);
    assert.ok(!contains(tree, t("advancedCalibration.reviewHelpTitle")));
    steps.push({ back: "Review help", verified: confirm });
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
    const reimport = t("calibration.reImport");
    const back = t("advancedCalibration.back");
    const outer = t("setup.outerTitle");
    const dialog = t("advancedCalibration.leaveTitle");
    const selection = t(hasControls ? "setup.controlsTitle" : "setup.buttonsTitle");
    const hardwareBack = async (expected) => {
      dev.guard();
      dev.agent("back");
      await delay(700);
      tree = dev.snapshot();
      visible(tree, expected);
      steps.push({ back: "Android", verified: expected });
    };
    await tap(picker, "button", t("setup.retry"));
    await tap(picker, "button", outer);
    await tap(t("mode.help"), "button", t("setup.tutorial"));
    await hardwareBack(outer);
    const initial = await link.wait((s) => s.crop && s.attempts === 2 && !s.busy);
    // Exercise the crop gesture on the 1080 × 2340 S25+ in the saved draft only.
    await swipe(540, 1200, 540, 1110);
    const moved = await link.wait((s) => s.crop && s.crop.y < initial.crop.y);
    assert.equal(moved.crop.width, initial.crop.width);
    await swipe(245, 1200, 340, 1200);
    const resized = await link.wait((s) => s.crop && s.crop.width < moved.crop.width);
    assert.ok(resized.crop.x > moved.crop.x);
    assert.equal(resized.crop.y, moved.crop.y);
    tree = dev.snapshot();
    steps.push({ swipe: "move and resize", verified: "smaller crop" });
    await tap(reimport, "button", outer);
    const cancelled = await link.wait((s) => s.attempts === 3 && !s.busy);
    assert.deepEqual(cancelled.crop, resized.crop);
    await tap(reimport, "button", t("errors.unableToProcessImage"));
    const failed = await link.wait((s) => s.attempts === 4 && !s.busy);
    assert.deepEqual(failed.crop, resized.crop);
    await tap(reimport, "button", outer);
    const replaced = await link.wait((s) => s.attempts === 5 && !s.busy);
    assert.deepEqual(replaced.crop, initial.crop);
    await tap(next, "button", selection);
    await tap(back, "button", outer);
    await tap(next, "button", selection);
    await hardwareBack(dialog);
    await tap(t("setup.stay"), "button", selection);
    // The header precedes the identically labelled footer Back in the tree.
    const header = tree.split("\n").find((line) => line.includes("[button]") && contains(line, back));
    assert.ok(header, "Missing top-left Back");
    press(header, back, "button");
    await delay(600);
    tree = dev.snapshot();
    visible(tree, dialog);
    steps.push({ tap: "Header Back", verified: dialog });
    await tap(t("advancedCalibration.leaveConfirm"), "button", choose);
    const restored = await link.wait((s) => s.pathname === "/customize" && s.step === "imageSelection");
    assert.deepEqual(restored.savedCrop, entryState.savedCrop);
    assert.equal(restored.selectedAdvancedTarget, flow);
    return { id, locale, colorScheme, steps, route: restored.pathname };
  }
  const photo = (key) => t("customize." + key);
  await tap(photo("chooseImage"), "button", "quick-panel-preview-stage");
  const positioned = await link.wait((s) => s.step === "adjustBackground" && s.transform && s.photos === 1);
  const unchanged = async (attempt) => {
    const state = await link.wait((s) => !s.busy && s.photos === attempt);
    assert.deepEqual(state.transform, positioned.transform);
    assert.equal(state.imageHeight, positioned.imageHeight);
    assert.equal(state.selectedAdvancedTarget, flow);
  };
  await tap(photo("imagePlacementHelpButton"), "button", photo("imagePlacementHelpTitle"));
  await tap(t("mode.gotIt"), "button", photo("chooseAnotherImage"));
  await unchanged(1);
  if (hasButtons) {
    visible(tree, "78%");
    await tap(photo("identifiersTab"), undefined, photo("buttonIdentifierContentTitle"));
    visible(tree, photo("positionRowTitle"));
    visible(tree, photo("appearanceRowTitle"));
    // Exercise transactional Position sheet: Cancel & Back discard; Confirm commits Apart without altering transform.
    await tap(photo("positionRowTitle"), "button", photo("positionArrangementTitle"));
    await tap(photo("positionArrangementApart"), undefined, photo("positionSidePadding"));
    await tap(t("common.cancel"), "button", photo("positionSummaryTogether"));
    await unchanged(1);
    await tap(photo("positionRowTitle"), "button", photo("positionArrangementTitle"));
    await tap(photo("positionArrangementApart"), undefined, photo("positionSidePadding"));
    dev.guard();
    dev.agent("back");
    await delay(550);
    tree = dev.snapshot();
    visible(tree, photo("positionSummaryTogether"));
    assert.ok(!contains(tree, photo("positionSidePadding")));
    steps.push({ back: "Position cancel", verified: photo("positionSummaryTogether") });
    await unchanged(1);
    await tap(photo("positionRowTitle"), "button", photo("positionArrangementTitle"));
    await tap(photo("positionArrangementApart"), undefined, photo("positionSidePadding"));
    await tap(photo("resetSidePadding"), "button", "35%");
    await tap(t("common.confirm"), "button", photo("positionSummaryApart"));
    await unchanged(1);
    // Exercise transactional 2.0 Appearance sheet: Full preview + Back, Cancel discards, Confirm applies before export.
    await tap(photo("appearanceRowTitle"), "button", photo("appearanceAllButtons"));
    await tap(photo("appearanceFullPreview"), "button", photo("appearanceBackToSheet"));
    dev.guard();
    dev.agent("back");
    await delay(550);
    tree = dev.snapshot();
    visible(tree, photo("appearanceTabQuick"));
    assert.ok(!contains(tree, photo("appearanceBackToSheet")));
    steps.push({ back: "Full preview", verified: photo("appearanceTabQuick") });
    await tap(photo("appearanceTabParts"), undefined, photo("appearanceCircleColor"));
    await tap(t("common.cancel"), "button", photo("appearanceRowTitle"));
    await unchanged(1);
    await tap(photo("appearanceRowTitle"), "button", photo("appearanceAllButtons"));
    await tap(photo("buttonIdentifierBackgroundLight"), "button", photo("appearanceOpacityAllParts"));
    await tap(photo("appearanceTabParts"), undefined, photo("appearanceCircleColor"));
    await tap(photo("appearancePartIcon"), undefined, photo("appearanceIconColor"));
    await tap(t("common.confirm"), "button", photo("appearanceRowTitle"));
    await unchanged(1);
    await tap(photo("buttonIdentifierContentNoneAccessibility"), undefined, photo("buttonsPhotoOnlyNote"));
    assert.ok(!contains(tree, photo("appearanceRowTitle")));
    await tap(photo("buttonIdentifierContentIconAccessibility"), undefined, photo("appearanceRowTitle"));
    await tap(photo("buttonIdentifierContentBothAccessibility"), undefined, photo("positionSummaryApart"));
    await tap(photo("buttonAdjustmentImageTab"), undefined, photo("chooseAnotherImage"));
    await unchanged(1);
  } else {
    assert.ok(!contains(tree, photo("identifiersTab")));
  }
  await tap(photo("chooseAnotherImage"), "button", photo("exportPngs"));
  await unchanged(2); // picker cancelled
  await tap(photo("chooseAnotherImage"), "button", photo("replacementFailed"));
  await tap(photo("keepCurrent"), "button", photo("chooseAnotherImage"));
  await unchanged(3);
  await tap(photo("resetPosition"), "button", photo("exportPngs"));
  await link.wait((s) => s.transform && s.transform.scale !== positioned.transform.scale);
  await tap(photo("chooseAnotherImage"), "button", photo("replacementFailed"));
  await tap(photo("tryAnother"), "button", "quick-panel-preview-stage");
  const readyForExport = await link.wait(
    (s) => !s.busy && s.photos === 5 && s.imageWidth === 2048 && s.imageHeight === 1536,
  );
  if (hasButtons) visible(tree, "78%");
  // Run 1: capture failure after panel #1 -> F6, zero Gallery writes, owned files cleaned, edits preserved.
  await tap(t("customize.exportPngs"), "button", t("export.captureFailedTitle"));
  visible(tree, t("export.captureFailedBody"));
  const afterCaptureFail = await link.wait(
    (s) => !s.isExporting && s.exportFailure?.kind === "capture",
    20000,
  );
  assert.equal(afterCaptureFail.pathname, "/customize");
  assert.equal(afterCaptureFail.exportStats.galleryWriteCount, 0);
  assert.equal(afterCaptureFail.exportStats.ownedCount, 0);
  assert.deepEqual(afterCaptureFail.transform, readyForExport.transform);
  assert.equal(afterCaptureFail.lastExportedAdvancedTarget, null);
  await tap(t("common.close"), "button", photo("exportPngs"));
  // Run 2: permission denied -> distinct dialog without partial-save warning, owned files cleaned.
  await tap(t("customize.exportPngs"), "button", t("export.permissionDeniedTitle"));
  visible(tree, t("export.permissionDeniedBody").slice(0, 34).trim());
  const afterPermissionFail = await link.wait(
    (s) => !s.isExporting && s.exportFailure?.kind === "permissionDenied",
    20000,
  );
  assert.equal(afterPermissionFail.pathname, "/customize");
  assert.equal(afterPermissionFail.exportStats.galleryWriteCount, 0);
  assert.equal(afterPermissionFail.exportStats.ownedCount, 0);
  assert.equal(afterPermissionFail.lastExportedAdvancedTarget, null);
  // Run 3: retry -> Gallery failure after 1st write -> F7 partial-save warning, no Result, owned files cleaned.
  await tap(t("export.tryAgain"), "button", t("export.galleryFailedTitle"));
  visible(tree, t("export.galleryPartialBody").slice(0, 34).trim());
  const afterPartialFail = await link.wait(
    (s) => !s.isExporting && s.exportFailure?.kind === "galleryPartialWrite",
    20000,
  );
  assert.equal(afterPartialFail.pathname, "/customize");
  assert.equal(afterPartialFail.exportStats.galleryWriteCount, 1);
  assert.equal(afterPartialFail.exportStats.ownedCount, 0);
  assert.equal(afterPartialFail.lastExportedAdvancedTarget, null);
  // Run 4: retry -> fresh run succeeds and navigates to Result.
  await tap(t("export.tryAgain"), "button");
  const result = await link.wait((s) => s.pathname === "/result" && s.elapsed >= 650, 30000);
  tree = dev.snapshot();
  visible(tree, t("export.successTitle"));
  visible(tree, t("export.openGoodLock"));
  visible(tree, t("export.backHome"));
  visible(tree, "01");
  if (hasControls) {
    assert.ok(!contains(tree, t("panels.volume")), "Disabled Volume must not appear on Result");
  }
  const expected = [
    ...(flow !== "buttons" ? ["buttonBox", "mediaPlayer", "brightness"] : []),
    ...(hasButtons ? ["button-1", "button-2", "button-3", "button-4", "button-5"] : []),
  ];
  assert.equal(result.locale, locale, "Journey locale mismatch");
  assert.equal(result.colorScheme, colorScheme, "Journey color scheme mismatch");
  assert.deepEqual(result.exports, expected);
  assert.deepEqual(result.order, expected);
  assert.equal(result.exportStats.ownedCount, expected.length);
  assert.equal(result.lastExportedAdvancedTarget, flow);
  // Exercise X2 Good Lock unavailable fallback: Close and Galaxy Store both preserve Result.
  await tap(t("export.openGoodLock"), "button", t("export.goodLockUnavailableTitle"));
  const fallbackBody = t("export.goodLockUnavailableDescription");
  visible(tree, fallbackBody.length > 34 ? fallbackBody.slice(0, 34).trim() : fallbackBody);
  visible(tree, t("common.close"));
  visible(tree, t("export.openSamsungStore"));
  await tap(t("common.close"), "button", t("export.backHome"));
  assert.ok(!contains(tree, t("export.goodLockUnavailableTitle")));
  await tap(t("export.openGoodLock"), "button", t("export.goodLockUnavailableTitle"));
  await tap(t("export.openSamsungStore"), "button", t("export.backHome"));
  assert.ok(!contains(tree, t("export.goodLockUnavailableTitle")));
  const afterHandoff = await link.wait((s) => s.pathname === "/result");
  assert.deepEqual(afterHandoff.exports, expected);
  assert.equal(afterHandoff.exportStats.ownedCount, expected.length);
  return { id, locale, colorScheme, steps, route: afterHandoff.pathname, exports: afterHandoff.exports };
}

async function journeys(dev, link, dir, { locale, colorScheme, flow: selected, diagnose: diagnostics, retries, resume }) {
  const file = path.join(dir, "journeys.json");
  const meta = path.join(dir, "journey-source.json");
  const input = { locale, colorScheme, flow: selected ?? "all", source: inventory.fingerprint() };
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
      // Charge discarded attempts to retries, excluding idle time between runs.
      for (let attempt = 0; attempt <= Number(retries); attempt++) {
        const steps = [];
        const timed = timedAttempt(dev, link, results[index]?.timing?.elapsedMs ?? 0);
        try {
          const verified = await journey(timed, locale, colorScheme, flow, kind, steps);
          results[index] = { ...verified, timing: timed.report() };
          console.log("Journey verified", verified.id, steps.length, "taps");
          break;
        } catch (error) {
          console.error("Journey failed", flow, kind, steps.at(-1), error.message.slice(0, 300));
          results[index] = { id, steps, error: error.message.slice(0, 400), timing: timed.report() };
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
