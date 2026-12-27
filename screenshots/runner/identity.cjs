const assert = require("node:assert/strict");
const { locales, colorSchemes, controls } = require("../inventory.ts");

function destination(scene) {
  if (scene.interaction?.startsWith("export")) return "/result";
  if (scene.interaction === "recalibrate")
    return "/advanced-calibration";
  return scene.route;
}

function assertRender(scene, state, locale, colorScheme) {
  const route = destination(scene);
  assert.ok(locales.includes(locale), "Invalid expected locale");
  assert.ok(colorSchemes.includes(colorScheme), "Invalid expected color scheme");
  assert.equal(state.id, scene.id);
  assert.equal(state.locale, locale, "Locale mismatch");
  assert.equal(state.colorScheme, colorScheme, "Color scheme mismatch");
  assert.ok(state.token && state.elapsed >= 550, "Missing render acknowledgement");
  assert.equal(state.pathname, route);
  assert.deepEqual(state.unapplied, []);
  const steps = {
    "/": "landing",
    "/select-mode": "landing",
    "/update-dialog-preview": "landing",
    "/advanced-calibration": "advancedCalibration",
    "/customize": scene.image ? "adjustBackground" : "imageSelection",
    "/result": "exported",
  };
  assert.equal(state.step, steps[route]);
  if (scene.flow !== "shared")
    assert.equal(state.selectedAdvancedTarget, scene.flow);
  assert.equal(state.keyboard, scene.interaction === "keyboard");
  assert.equal(state.isExporting, scene.loading === "export");
  if (scene.loading === "export") {
    assert.equal(state.exportProgress?.phase, scene.exportPhase ?? "capturing");
    assert.ok(state.exportProgress?.total > 0 && state.exportProgress?.completed > 0);
  }
  if (scene.exportFailureKind) {
    assert.equal(state.exportFailure?.kind, scene.exportFailureKind);
  }
  if (scene.inventory === "A03" || scene.inventory === "O09") {
    assert.ok(state.crop?.width > 0 && state.crop.height > 0, "Missing confirmed crop");
    if (scene.flow !== "buttons") assert.deepEqual(state.enabledControls, scene.controls ?? controls);
  }
  if (scene.inventory === "A04" || scene.inventory === "O10" || scene.id.endsWith("-buttons-preview")) {
    assert.ok(state.crop?.width > 0 && state.crop.height > 0, "Missing confirmed crop");
    const expectedButtons = scene.empty
      ? []
      : [
          { id: "button-1", label: "Wi-Fi", customIconId: null },
          { id: "button-2", label: "Bluetooth", customIconId: null },
          { id: "button-3", label: "Shazam", customIconId: "music" },
          { id: "button-4", label: "Quick Share", customIconId: null },
          { id: "button-5", label: "Mobile Data", customIconId: null },
        ];
    assert.deepEqual(state.selectedButtons, expectedButtons);
  }
  if (scene.inventory === "A05" || scene.inventory === "O04" ||
    /^A0[6-9]$|^A1[01]$/.test(scene.inventory) ||
    scene.inventory === "O05" || scene.inventory === "O06") {
    assert.ok(state.crop?.width > 0 && state.crop.height > 0, "Missing confirmed crop");
  }
  if (scene.image) {
    const { scale, x, y } = state.transform;
    assert.ok(scale > 0 && [scale, x, y].every(Number.isFinite), "Missing placement");
  }
  if (route === "/result") {
    const controls = ["buttonBox", "mediaPlayer", "brightness", "volume"];
    const buttons = Array.from(
      { length: scene.shape === "one" ? 1 : 5 },
      (_, index) => "button-" + (index + 1),
    );
    const order = [
      ...(scene.flow === "buttons" ? [] : controls),
      ...(["combined", "buttons"].includes(scene.flow) ? buttons : []),
    ];
    assert.deepEqual(state.exports, order);
    assert.deepEqual(state.order, order);
  }
}
module.exports = { assertRender, destination };
