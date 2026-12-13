const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const sharp = require("sharp");
const { audit } = require("./runner/inventory.cjs");
const { compare, locate } = require("./runner/report.cjs");
const { capture, reusable, hasRefreshBanner } = require("./runner/images.cjs");
const { translate, checkScene } = require("./runner/actions.cjs");
const { device } = require("./runner/device.cjs");
const { assertRender } = require("./runner/identity.cjs");
const { execFileSync } = require("node:child_process");
const { flows, controls, buttons } = require("./inventory.ts");

function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qpbc-check-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
test("all routes, overlays, translations and adjustment steps have owners", () => {
  const { scenes, journeys } = audit();
  const ids = new Set(scenes.map((s) => s.id));
  assert.equal(journeys.length, flows.length * 2);
  for (const flow of flows) {
    for (const state of ["import", "outer", "recalibrate", "positioned", "exporting", "result"]) {
      assert.ok(ids.has(flow + "-" + state));
    }
    if (flow === "default") continue;
    const panels = [...(flow === "buttons" ? [] : controls), ...(flow === "controls" ? [] : buttons)];
    for (const panel of panels) assert.ok(ids.has(flow + "-adjust-" + panel));
  }
});
test("unsafe targets and mismatched UI evidence fail", () => {
  assert.throws(() => device());
  assert.throws(() => locate("../review", "en"));
  assert.throws(() => locate("review", "../en"));
  const scene = { id: "home", expect: "landing.startCustomizing" };
  const state = { id: "home", unapplied: [] };
  const t = translate("en");
  const tree = "scene-home " + t(scene.expect);
  checkScene(scene, state, tree, t);
  assert.throws(() => checkScene(scene, { ...state, id: "mode" }, tree, t));
  assert.throws(() => checkScene(scene, { ...state, unapplied: ["phase"] }, tree, t));
  assert.throws(() => checkScene(scene, state, "scene-home Render Error", t));
  assert.throws(() => checkScene(scene, state, "scene-home", t));
  assert.ok(t("advancedCalibration.panelSubtitle", "Wi-Fi").includes("Wi-Fi"));
});
test("wrong locale, route, export order and stale states cannot pass a result", () => {
  const scene = {
    id: "buttons-result-one",
    route: "/customize",
    flow: "buttons",
    image: "positioned",
    shape: "one",
    interaction: "export",
  };
  const state = {
    id: scene.id,
    token: "new",
    elapsed: 800,
    locale: "en",
    pathname: "/result",
    step: "exported",
    selectedAdvancedTarget: "buttons",
    transform: { scale: 1, x: 2, y: 3 },
    keyboard: false,
    isExporting: false,
    exports: ["button-1"],
    order: ["button-1"],
    unapplied: [],
  };
  assertRender(scene, state, "en");
  for (const change of [
    { locale: "zh" },
    { pathname: "/customize" },
    { exports: ["button-2"] },
    { order: [] },
    { elapsed: 10 },
    { keyboard: true },
    { selectedAdvancedTarget: "combined" },
    { transform: null },
  ]) {
    assert.throws(() => assertRender(scene, { ...state, ...change }, "en"));
  }
});
test("Metro opt-in cannot activate in production or a regular development session", () => {
  const script =
    'const path=require("./metro.config.js").transformer.babelTransformerPath;' +
    'console.log(path===require.resolve("./screenshots/transformer.cjs")?"capture-enabled":"capture-disabled")';
  for (const [mode, variant, flag, expected] of [
    ["production", "dev", "1", false],
    ["development", "", "1", false],
    ["development", "dev", "", false],
    ["development", "dev", "1", true],
  ]) {
    const lines = execFileSync(process.execPath, ["-e", script], {
      encoding: "utf8",
      windowsHide: true,
      env: { ...process.env, NODE_ENV: mode, APP_VARIANT: variant, QPBC_CAPTURE: flag },
    });
    assert.equal(lines.includes("capture-enabled"), expected);
  }
});
test("regression heatmap keeps exact and thresholded counts separate", async (t) => {
  const out = path.join(temp(t), "diff.png");
  const image = (data) =>
    sharp(Buffer.from(data), { raw: { width: 2, height: 1, channels: 3 } })
      .png()
      .toBuffer();
  const before = await image([0, 0, 0, 0, 0, 0]);
  const after = await image([12, 0, 0, 0, 13, 0]);
  const result = await compare(before, after, out);
  assert.equal(result.changed, 1);
  assert.equal(result.exact, 2);
  assert.equal(result.percent, 50);
  assert.deepEqual(result.bounds, [1, 0, 1, 0]);
  assert.ok(fs.existsSync(out));
});
test("capture rejects refresh UI, masks private areas and invalidates corrupted files", async (t) => {
  const dir = temp(t);
  const state = { id: "screen", top: 95, bottom: 42, keyboard: true, keyboardHeight: 810 };
  const make = (background) =>
    sharp({ create: { width: 1080, height: 2340, channels: 3, background } })
      .png()
      .toBuffer();
  let frame = await make("#007de0");
  const dev = {
    guard() {},
    agent(cmd, file, flag) {
      assert.equal(cmd, "screenshot");
      assert.equal(flag, "--no-stabilize");
      fs.writeFileSync(file, frame);
    },
  };
  assert.ok(await hasRefreshBanner(frame, state.top));
  await assert.rejects(capture(dev, dir, state), /refresh/);
  assert.equal(fs.existsSync(path.join(dir, "pending.png")), false);
  frame = await make("#ffffff");
  const result = { ...(await capture(dev, dir, state)), state };
  const file = path.join(dir, "screen.png");
  assert.equal(await reusable(file, result), true);
  const pixels = await sharp(file).removeAlpha().raw().toBuffer();
  assert.equal(pixels[0], 21);
  assert.equal(pixels[3 * 1080 * 200], 255);
  assert.equal(pixels[3 * 1080 * 1490], 21);
  fs.writeFileSync(file, "damaged");
  assert.equal(await reusable(file, result), false);
});
