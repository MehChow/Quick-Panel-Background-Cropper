const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const sharp = require("sharp");
const { audit } = require("./runner/inventory.cjs");
const { compare, locate, report } = require("./runner/report.cjs");
const { validate } = require("./runner/validate.cjs");
const { capture, reusable, hasRefreshBanner, hash } = require("./runner/images.cjs");
const { translate, checkScene } = require("./runner/actions.cjs");
const { device } = require("./runner/device.cjs");
const { assertRender } = require("./runner/identity.cjs");
const { execFileSync } = require("node:child_process");
const { flows, controls, buttons, locales, colorSchemes, inventory } = require("./inventory.ts");

function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qpbc-check-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

async function writeFixtureRun({
  resultsRoot,
  run,
  locale,
  colorScheme,
  scene,
  stateOverrides = {},
  recordOverrides = {},
  background = "#14141a",
}) {
  const dir = locate(run, locale, colorScheme, resultsRoot);
  fs.mkdirSync(path.join(dir, "images"), { recursive: true });
  const png = await sharp({
    create: { width: 1080, height: 2340, channels: 3, background },
  })
    .png()
    .toBuffer();
  const imagePath = path.join(dir, "images", scene.id + ".png");
  fs.writeFileSync(imagePath, png);
  const state = {
    id: scene.id,
    token: `${run}-${colorScheme}-${locale}-token`,
    elapsed: 900,
    locale,
    colorScheme,
    pathname: scene.route,
    step: "landing",
    selectedAdvancedTarget: null,
    transform: null,
    keyboard: false,
    keyboardHeight: 0,
    top: 95,
    bottom: 42,
    isExporting: false,
    exports: [],
    order: [],
    unapplied: [],
    ...stateOverrides,
  };
  const record = {
    name: run,
    locale,
    colorScheme,
    source: "fixture-source-hash",
    signature: hash(JSON.stringify([scene])),
    started: new Date().toISOString(),
    finished: new Date().toISOString(),
    expected: [scene.id],
    results: {
      [scene.id]: {
        sha256: hash(png),
        width: 1080,
        height: 2340,
        state,
        duration: 120,
      },
    },
    failures: {},
    attempts: [],
    ...recordOverrides,
  };
  fs.writeFileSync(path.join(dir, "run.json"), JSON.stringify(record, null, 2));
  return dir;
}

test("all routes, overlays, translations (en/zh/es) and adjustment steps have owners", () => {
  const { scenes, journeys, locales: auditedLocales, colorSchemes: auditedSchemes } = audit();
  assert.deepEqual(auditedLocales, ["en", "zh", "es"]);
  assert.deepEqual(auditedSchemes, ["light", "dark"]);
  assert.deepEqual(locales, ["en", "zh", "es"]);
  assert.deepEqual(colorSchemes, ["light", "dark"]);
  const ids = new Set(scenes.map((s) => s.id));
  assert.deepEqual(flows, ["controls", "buttons", "combined"]);
  assert.ok(ids.has("mode-help") && ids.has("target-loop"));
  assert.ok(scenes.every((s) => s.route !== "/calibration"));
  assert.equal(journeys.length, flows.length * 2);
  for (const flow of flows) {
    for (const state of ["import", "import-busy", "import-failed", "outer", "outer-help", "reimport-busy", "leave", "recalibrate", "positioned", "exporting", "result"]) {
      assert.ok(ids.has(flow + "-" + state));
    }
    assert.ok(ids.has("target-" + flow));
    assert.ok(ids.has("target-" + flow + "-saved"));
    const panels = [...(flow === "buttons" ? [] : controls), ...(flow === "controls" ? [] : buttons)];
    for (const panel of panels) assert.ok(ids.has(flow + "-adjust-" + panel));
  }
});

test("unsafe targets, scheme/locale paths and mismatched UI evidence fail", () => {
  assert.throws(() => device());
  assert.throws(() => locate("../review", "en", "dark"));
  assert.throws(() => locate("review", "../en", "dark"));
  assert.throws(() => locate("review", "en", "../dark"));
  assert.throws(() => locate("review", "fr", "dark"));
  assert.throws(() => locate("review", "es", "sepia"));
  const lightEs = locate("baseline", "es", "light");
  const darkEs = locate("baseline", "es", "dark");
  assert.notEqual(lightEs, darkEs);
  assert.ok(lightEs.endsWith(path.join("baseline", "light", "es")));
  assert.ok(darkEs.endsWith(path.join("baseline", "dark", "es")));

  const scene = { id: "home", expect: "landing.startCustomizing" };
  const state = { id: "home", unapplied: [] };
  for (const locale of locales) {
    const t = translate(locale);
    const tree = "scene-home " + t(scene.expect);
    checkScene(scene, state, tree, t);
    assert.ok(t("setup.alignmentTitle", "Wi-Fi").includes("Wi-Fi"));
  }
  const tEn = translate("en");
  const tree = "scene-home " + tEn(scene.expect);
  assert.throws(() => checkScene(scene, { ...state, id: "mode" }, tree, tEn));
  assert.throws(() => checkScene(scene, { ...state, unapplied: ["phase"] }, tree, tEn));
  assert.throws(() => checkScene(scene, state, "scene-home Render Error", tEn));
  assert.throws(() => checkScene(scene, state, "scene-home", tEn));
});

test("wrong locale, color scheme, route, export order and stale states cannot pass a result", () => {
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
    locale: "es",
    colorScheme: "light",
    pathname: "/result",
    step: "exported",
    selectedAdvancedTarget: "buttons",
    transform: { scale: 1, x: 2, y: 3 },
    keyboard: false,
    keyboardHeight: 0,
    top: 95,
    bottom: 42,
    isExporting: false,
    exports: ["button-1"],
    order: ["button-1"],
    unapplied: [],
  };
  assertRender(scene, state, "es", "light");
  assertRender(scene, { ...state, colorScheme: "dark" }, "es", "dark");
  for (const change of [
    { locale: "en" },
    { locale: "zh" },
    { colorScheme: "dark" },
    { colorScheme: undefined },
    { pathname: "/customize" },
    { exports: ["button-2"] },
    { order: [] },
    { elapsed: 10 },
    { keyboard: true },
    { selectedAdvancedTarget: "combined" },
    { transform: null },
  ]) {
    assert.throws(() => assertRender(scene, { ...state, ...change }, "es", "light"));
  }
});

test("light and dark baselines stay distinct and mismatched scheme or locale fails validation", async (t) => {
  const resultsRoot = temp(t);
  const homeScene = inventory.find((s) => s.id === "home");
  assert.ok(homeScene);

  // Separate Light and Dark Spanish baselines validate independently and record colorScheme
  await writeFixtureRun({
    resultsRoot,
    run: "base",
    locale: "es",
    colorScheme: "light",
    scene: homeScene,
    background: "#fffcf5",
  });
  await writeFixtureRun({
    resultsRoot,
    run: "base",
    locale: "es",
    colorScheme: "dark",
    scene: homeScene,
    background: "#14141a",
  });
  const lightCoverage = await report({
    run: "base",
    locale: "es",
    colorScheme: "light",
    resultsRoot,
  });
  const darkCoverage = await report({
    run: "base",
    locale: "es",
    colorScheme: "dark",
    resultsRoot,
  });
  assert.equal(lightCoverage.colorScheme, "light");
  assert.equal(darkCoverage.colorScheme, "dark");

  const lightEvidence = await validate({
    run: "base",
    locale: "es",
    colorScheme: "light",
    partial: true,
    resultsRoot,
  });
  const darkEvidence = await validate({
    run: "base",
    locale: "es",
    colorScheme: "dark",
    partial: true,
    resultsRoot,
  });
  assert.equal(lightEvidence.colorScheme, "light");
  assert.equal(lightEvidence.locale, "es");
  assert.equal(darkEvidence.colorScheme, "dark");
  assert.equal(darkEvidence.locale, "es");

  // Mismatched colorScheme inside rendered state fails report and validate
  await writeFixtureRun({
    resultsRoot,
    run: "bad-scheme-state",
    locale: "es",
    colorScheme: "light",
    scene: homeScene,
    stateOverrides: { colorScheme: "dark" },
  });
  await assert.rejects(
    report({ run: "bad-scheme-state", locale: "es", colorScheme: "light", resultsRoot }),
    /Color scheme mismatch/,
  );

  // Mismatched locale inside rendered state fails report
  await writeFixtureRun({
    resultsRoot,
    run: "bad-locale-state",
    locale: "es",
    colorScheme: "dark",
    scene: homeScene,
    stateOverrides: { locale: "en" },
  });
  await assert.rejects(
    report({ run: "bad-locale-state", locale: "es", colorScheme: "dark", resultsRoot }),
    /Locale mismatch/,
  );

  // Tampered coverage.json scheme or locale fails validate
  const darkDir = locate("base", "es", "dark", resultsRoot);
  const coveragePath = path.join(darkDir, "coverage.json");
  const originalCoverage = fs.readFileSync(coveragePath, "utf8");
  fs.writeFileSync(
    coveragePath,
    JSON.stringify({ ...JSON.parse(originalCoverage), colorScheme: "light" }, null, 2),
  );
  await assert.rejects(
    validate({ run: "base", locale: "es", colorScheme: "dark", partial: true, resultsRoot }),
    /Gallery color scheme mismatch/,
  );
  fs.writeFileSync(
    coveragePath,
    JSON.stringify({ ...JSON.parse(originalCoverage), locale: "en" }, null, 2),
  );
  await assert.rejects(
    validate({ run: "base", locale: "es", colorScheme: "dark", partial: true, resultsRoot }),
  );
  fs.writeFileSync(coveragePath, originalCoverage);

  // Cross-scheme comparison (e.g. light run JSON placed under dark baseline path) fails report
  const darkRunPath = path.join(darkDir, "run.json");
  const darkRunRaw = fs.readFileSync(darkRunPath, "utf8");
  fs.writeFileSync(
    darkRunPath,
    JSON.stringify({ ...JSON.parse(darkRunRaw), colorScheme: "light" }, null, 2),
  );
  await assert.rejects(
    report({ run: "base", locale: "es", colorScheme: "dark", resultsRoot }),
    /Run metadata mismatch/,
  );
});

function transformSource(filename, src, options = {}) {
  const { ast } = require("./transformer.cjs").transform({
    filename: path.resolve(filename),
    src,
    options: {
      dev: true, platform: "android", projectRoot: process.cwd(),
      customTransformOptions: { routerRoot: "src/app", engine: "hermes" },
      ...options,
    },
  });
  return require("@babel/generator").default(ast).code;
}

test("only Android capture redirects Result links and shared export files to fixture services", () => {
  const { resultModules, destinations } = audit();
  assert.equal(destinations["controls-good-lock-unavailable"].owner, "src/features/quick-panel/result/ResultScreen");
  assert.equal(destinations["combined-review"].owner, "src/features/quick-panel/calibration/advanced/AdvancedCalibrationScreen");
  for (const [filename, stub, native] of [
    [resultModules.links, "external", "expo-linking"],
    ["src/features/quick-panel/shared/export-files.ts", "exports", "expo-media-library"],
  ]) {
    const src = fs.readFileSync(filename, "utf8");
    const capture = transformSource(filename, src);
    assert.ok(capture.includes("screenshots/runtime/" + stub));
    assert.ok(!capture.includes(native));
    for (const options of [{ dev: false }, { platform: "ios" }]) {
      const regular = transformSource(filename, src, options);
      assert.ok(regular.includes(native));
      assert.doesNotMatch(regular, /screenshots\/runtime/);
    }
  }
});

test("capture seeds every configured hook in the real modules and rejects partial matches", () => {
  const root = "src/features/quick-panel/";
  const files = fs.readdirSync(root, { recursive: true });
  const targets = {
    SelectModeScreen: ["isHelpOpen"],
    useAdvancedCalibrationScreen: ["phase", "grid"],
    CalibrationFlow: ["isGridHelpOpen", "isHelpOpen"],
    useCalibrationSetup: ["isLeaveDialogOpen"],
    ButtonPanelSelection: ["query", "pendingCustomLabel"],
    CustomizeScreen: ["isHelpOpen", "identifiers"],
    CustomizePreviewSection: ["isAppearanceDialogOpen", "isPositionSheetOpen"],
    ButtonAppearanceSheet: ["focusedIndex", "isOverallPreviewOpen"],
    useButtonAppearanceDraft: ["activeTab", "selectedPart", "isHexEditing", "hexText", "hexError"],
    useGoodLockLink: ["isOpeningGoodLock", "isGoodLockDialogOpen", "isOpeningSamsungStore"],
    useAdvancedPanelCommitGate: ["isPanelGesturePending"],
  };
  for (const [name, keys] of Object.entries(targets)) {
    const filename = name === "useGoodLockLink" ? audit().resultModules.handoff :
      root + files.find(file => path.parse(file).name === name && /\.tsx?$/.test(file));
    const src = fs.readFileSync(filename, "utf8");
    const code = transformSource(filename, src);
    const seeds = [...code.matchAll(/globalThis\.__qpbcInitial\("(\w+)",/g)].map(match => match[1]);
    assert.deepEqual(seeds.sort(), keys.sort(), name);
    const missing = keys[0];
    const changed = src.replace(new RegExp("\\[\\s*" + missing + "\\b"), "[renamed");
    assert.throws(() => transformSource(filename, changed), new RegExp(name + ".*useState.*" + missing));
  }
  const file = root + "CustomizeScreen.tsx";
  assert.throws(() => transformSource(file, "const [identifiers] = useState();"),
    /CustomizeScreen.*useState.*isHelpOpen.*identifiers/);
  const original = "const [identifiers] = useState(false), [isHelpOpen] = useState(() => true);";
  assert.match(transformSource(file, original, { customTransformOptions: {} }), /__qpbcInitial\("identifiers", false\)/);
});

test("capture patches each real appearance, preview and storage target or names the missing match", () => {
  for (const [file, literal, expected] of [
    ["customize/components/ButtonAppearanceSheetFrame.tsx", "maxWidth: 520", /__qpbcInitial\(['"]appearanceWidth['"], 520\)/],
    ["customize/components/ButtonAppearanceColorControls.tsx", "width < 360", /__qpbcInitial\(['"]appearanceWidth['"], width\) < 360/],
    ["customize/components/ButtonAppearancePresetCards.tsx", "width < 360", /__qpbcInitial\(['"]appearanceWidth['"], width\) < 360/],
    ["customize/hooks/useCustomizePreviewImage.ts", "if (!image) {", /__qpbcInitial\(['"]holdPreview['"], false\)/],
    ["store/preferences-storage.ts", "react-native-mmkv", /screenshots\/runtime\/memory/],
    ["store/launch-storage.ts", "react-native-mmkv", /screenshots\/runtime\/memory/],
    ["store/persistence/storage-instance.ts", "react-native-mmkv", /screenshots\/runtime\/memory/],
  ]) {
    const filename = "src/features/quick-panel/" + file;
    const src = fs.readFileSync(filename, "utf8");
    const code = transformSource(filename, src);
    assert.match(code, expected);
    assert.doesNotMatch(code, /["']react-native-mmkv["']/);
    assert.throws(() => transformSource(filename, src.replace(literal, "changed")),
      { message: new RegExp(file + ".*missing source match") });
  }
  for (const unisolated of [
    "src/features/quick-panel/new-store.ts",
    "src/features/quick-panel/store/startup-storage.ts",
    "src/features/quick-panel/store/calibration-storage.ts",
  ]) {
    assert.throws(() => transformSource(unisolated, 'import "react-native-mmkv";'),
      /Unisolated preferences/);
  }
});

test("non-capture transforms leave hooks, native storage and entry points untouched", () => {
  for (const options of [{ dev: false }, { platform: "ios" }]) {
    for (const filename of [
      "src/features/quick-panel/CustomizeScreen.tsx",
      "src/features/quick-panel/store/preferences-storage.ts",
      "src/features/quick-panel/store/launch-storage.ts",
      "src/features/quick-panel/store/persistence/storage-instance.ts",
      "src/app/_layout.tsx",
      "node_modules/expo-router/entry.js",
    ]) {
      const code = transformSource(filename, 'import "react-native-mmkv"; const [isHelpOpen] = useState(false);', options);
      assert.match(code, /react-native-mmkv/);
      assert.doesNotMatch(code, /__qpbcInitial|screenshots\/runtime/);
    }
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

test("production Metro excludes all inspection routes and keeps the three-target workflow", () => {
  const { developmentRoutes, devOwners, owners, destinations, scenes, journeys, screens } = audit();
  assert.equal(developmentRoutes.length, 5);
  assert.deepEqual(destinations["update-preview"], {
    route: "/update-dialog-preview",
    owner: "src/dev/play-update-preview/PlayUpdatePreviewScreen",
  });
  const routes = [...new Set([...Object.keys(owners), ...developmentRoutes, "/calibration"])];
  const routeFile = (route) => "src/app" + (route === "/" ? "/index" : route) + ".tsx";
  const screenFile = (owner) => owner + ".tsx";
  const files = [...routes.map(routeFile), ...screens.map(screenFile)];
  const devFiles = [...developmentRoutes.map(routeFile), ...Object.values(devOwners).map(screenFile)];
  assert.equal(journeys.length, 6);
  assert.deepEqual(flows, ["controls", "buttons", "combined"]);
  assert.equal(scenes.some((s) => ["D01", "D02", "O08"].includes(s.inventory)), false);
  for (const mode of ["production", "development"]) {
    const script =
      'const list = require("./metro.config.js").resolver.blockList;' +
      'const files = JSON.parse(process.argv[1]);' +
      'console.log(JSON.stringify(files.filter(f => list.some(re => re.test("/repo/" + f)))))';
    const blocked = execFileSync(process.execPath, ["-e", script, JSON.stringify(files)], {
      encoding: "utf8", windowsHide: true, env: { ...process.env, NODE_ENV: mode },
    });
    assert.deepEqual(JSON.parse(blocked).sort(), mode === "production" ? devFiles.sort() : []);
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

test("Compose labels resolve to their nested button and footer Back wins over the header", () => {
  const pressed = [];
  const { press } = require("./runner/actions.cjs").actions({
    guard() {}, agent: (_, ref) => pressed.push(ref),
  }, {}, "en");
  const tree = '@e1 [button] "Back"\n@e2 [group] "Back"\n  @e3 [button]\n@e4 [group] "Next"\n  @e5 [button]';
  press(tree, "Back", "button");
  press(tree, "Next", "button");
  const footer = '@e6 [group] "cancel"\n  @e7 [text] "取消"\n  @e8 [button]\n@e9 [group] "confirm"\n  @e10 [text] "確認"\n  @e11 [button]';
  press(footer, "取消", "button");
  press(footer, "確認", "button");
  assert.deepEqual(pressed, ["@e3", "@e5", "@e8", "@e11"]);
  assert.throws(() => press('@e1 [group] "Next"\n@e2 [button]', "Next", "button"));
  assert.throws(() => press('@e1 [group]\n  @e2 [text] "取消"\n@e3 [button]', "取消", "button"));
  assert.throws(() => press(footer.replace('"取消"', '"取消" [covered]'), "取消", "button"));
});

test("journey searches require focused, complete input even when a matching suggestion appears", async () => {
  const calls = [];
  const field = '@e1 [text-field]';
  let tree = field;
  const { fill } = require("./runner/actions.cjs").actions({
    guard() {},
    snapshot: () => tree,
    agent(command, value) {
      calls.push([command, value]);
      tree = field + ' [focused] "' + (command === "type" ? value : "") + '"';
    },
  }, { wait: (ready) => assert.ok(ready({ keyboard: true })) }, "zh");
  await fill(tree, "QUICK");
  assert.deepEqual(calls, [["press", "@e1"], ["type", "QUICK"]]);
  await assert.rejects(fill(field + " [covered]", "DATA"), /No actionable/);
  tree = field;
  await assert.rejects(fill(field + " [focused]", "DATA"), /lost focus/);
  const partial = field + ' [focused] "DA"\n@e2 [button] "DATA"';
  const composing = require("./runner/actions.cjs").actions({
    guard() {}, agent() {}, snapshot: () => partial,
  }, {}, "es");
  await assert.rejects(composing.fill(partial, "DATA"), /Incomplete search/);
});

test("journey checkpoints time retries, polling and focus failures without counting resume downtime", async (t) => {
  const { journeys } = require("./runner/journeys.cjs");
  const dir = temp(t);
  const options = { locale: "en", colorScheme: "dark", flow: "controls", retries: 1 };
  const text = translate("en");
  let clock = 0;
  t.mock.method(performance, "now", () => clock);
  t.mock.method(require("node:timers/promises"), "setTimeout", async ms => { clock += ms; });
  t.mock.method(require("./runner/inventory.cjs"), "fingerprint", () => "test-source");
  t.mock.method(console, "error", () => {});
  let attempts = 0;
  const link = {
    connected: () => true,
    async show() {
      clock += 20;
      if (++attempts === 1) throw new Error("Retry this mount");
    },
  };
  const trees = [
    '@e1 [button] "' + text("landing.startCustomizing") + '"',
    "Still loading",
    [text("mode.title"), text("mode.controls"), '@e2 [button] "' + text("mode.help") + '"'].join("\n"),
  ];
  const dev = {
    snapshot() { clock += 7; return trees.shift(); },
    guard() {
      clock += 2;
      if (!trees.length) throw new Error("QPBC Dev is not in focus");
    },
    agent() { clock += 5; },
  };
  const read = () => JSON.parse(fs.readFileSync(path.join(dir, "journeys.json")))[0];
  await assert.rejects(journeys(dev, link, dir, options), /not in focus/);
  assert.equal(attempts, 2);
  assert.equal(read().steps.length, 1);
  assert.deepEqual(read().timing, {
    inputMs: 9, snapshotMs: 21, readinessMs: 260, retryMs: 260, elapsedMs: 550,
  });
  clock += 50000;
  link.show = async () => { clock += 10; throw new Error("QPBC Dev is not in focus"); };
  await assert.rejects(journeys(dev, link, dir, { ...options, resume: true }), /not in focus/);
  assert.equal(attempts, 2);
  assert.deepEqual(read().timing, {
    inputMs: 0, snapshotMs: 0, readinessMs: 10, retryMs: 550, elapsedMs: 560,
  });
});

test("saved journeys must exit recalibration and match the captured source", async (t) => {
  const options = { resultsRoot: temp(t), run: "setup", locale: "es", colorScheme: "light" };
  const dir = await writeFixtureRun({ ...options, scene: inventory.find((s) => s.id === "home") });
  await report(options);
  const source = { locale: "es", colorScheme: "light", flow: "all", source: "fixture-source-hash" };
  const results = audit().journeys.map((id) => ({
    id, locale: "es", colorScheme: "light", steps: [{}],
    ...(id.endsWith("-new") ? { route: "/result", exports: ["buttonBox"] } : { route: "/customize" }),
  }));
  const save = () => {
    fs.writeFileSync(path.join(dir, "journeys.json"), JSON.stringify(results));
    fs.writeFileSync(path.join(dir, "journey-source.json"), JSON.stringify(source));
  };
  const check = () => validate({ ...options, partial: true, journeys: options.run });
  save();
  assert.equal((await check()).journeys.length, 6);
  const saved = results.find((r) => r.id.endsWith("-saved"));
  saved.route = "/advanced-calibration";
  save();
  await assert.rejects(check, /Saved layout/);
  saved.route = "/customize";
  source.source = "stale";
  save();
  await assert.rejects(check, /stale/);
});

test("Control captures require the selected subset and a confirmed crop in both paths", () => {
  for (const flow of ["controls", "combined"]) {
    for (const suffix of ["controls", "controls-some", "controls-empty", "controls-preview"]) {
      const scene = inventory.find((item) => item.id === flow + "-" + suffix);
      const state = {
        id: scene.id, token: "mounted", elapsed: 600, locale: "zh", colorScheme: "light",
        pathname: scene.route, step: "advancedCalibration", selectedAdvancedTarget: flow,
        unapplied: [], keyboard: false, isExporting: false,
        crop: { x: 30, y: 77, width: 213, height: 395 },
        enabledControls: suffix === "controls" ? controls : suffix === "controls-empty" ? [] : controls.slice(0, 3),
      };
      assertRender(scene, state, "zh", "light");
      for (const change of [{ crop: null }, { enabledControls: ["volume"] }]) {
        assert.throws(() => assertRender(scene, { ...state, ...change }, "zh", "light"));
      }
    }
  }
  assert.equal(inventory.some((s) => s.flow === "buttons" && s.inventory === "A03"), false);
});

test("Button selection, Peek and icon picker captures require the confirmed crop and ordered Buttons", () => {
  const fiveButtons = [
    { id: "button-1", label: "Wi-Fi", customIconId: null },
    { id: "button-2", label: "Bluetooth", customIconId: null },
    { id: "button-3", label: "Shazam", customIconId: "music" },
    { id: "button-4", label: "Quick Share", customIconId: null },
    { id: "button-5", label: "Mobile Data", customIconId: null },
  ];
  for (const flow of ["buttons", "combined"]) {
    for (const suffix of ["buttons", "buttons-empty", "buttons-duplicate", "buttons-preview", "icon-preset", "icon-other"]) {
      const scene = inventory.find((item) => item.id === flow + "-" + suffix);
      const state = {
        id: scene.id,
        token: "mounted",
        elapsed: 600,
        locale: "es",
        colorScheme: "dark",
        pathname: scene.route,
        step: "advancedCalibration",
        selectedAdvancedTarget: flow,
        unapplied: [],
        keyboard: false,
        isExporting: false,
        crop: { x: 30, y: 77, width: 213, height: 395 },
        ...(flow === "combined" ? { enabledControls: controls } : {}),
        selectedButtons: scene.empty ? [] : fiveButtons,
      };
      assertRender(scene, state, "es", "dark");
      assert.throws(() => assertRender(scene, { ...state, crop: null }, "es", "dark"));
      assert.throws(() =>
        assertRender(scene, { ...state, selectedButtons: scene.empty ? fiveButtons : [] }, "es", "dark"),
      );
    }
  }
});

test("Grid step and Help sheet captures cover 4x8 and all 1-8 limit combinations across targets", () => {
  for (const flow of flows) {
    for (const suffix of ["grid", "grid-1-1", "grid-1-8", "grid-8-1", "grid-8-8", "grid-help"]) {
      const scene = inventory.find((item) => item.id === flow + "-" + suffix);
      assert.ok(scene, "Missing grid scene " + flow + "-" + suffix);
      const state = {
        id: scene.id,
        token: "mounted",
        elapsed: 600,
        locale: "en",
        colorScheme: "dark",
        pathname: scene.route,
        step: "advancedCalibration",
        selectedAdvancedTarget: flow,
        unapplied: [],
        keyboard: false,
        isExporting: false,
        crop: { x: 30, y: 77, width: 213, height: 395 },
      };
      assertRender(scene, state, "en", "dark");
      assert.throws(() => assertRender(scene, { ...state, crop: null }, "en", "dark"));
    }
  }
});

test("the overlap scene name and header cannot stand in for the visible alert pill", () => {
  const scene = inventory.find((item) => item.id === "combined-overlap");
  const state = { id: scene.id, unapplied: [] };
  const t = translate("en");
  const header = [
    "scene-combined-overlap", t("mode.combined"), "Step 6 of 7",
    t("setup.alignmentTitle", "Bluetooth"), t("advancedCalibration.panelOverlapNotice"),
    t("advancedCalibration.snapStrengthTitle"),
  ].join("\n");
  assert.throws(() => checkScene(scene, state, header, t), /Missing overlap pill/);
  checkScene(scene, state, header + '\n@e10 [text] "Overlap"', t);
});

test("Alignment (R1-R4) and Review (R5-R7) captures cover all targets and retire legacy zoom scenarios", () => {
  assert.equal(inventory.some((s) => s.id.includes("-zoom-")), false);
  for (const flow of flows) {
    for (const suffix of ["snap-low", "snap-strong", "gesture-pending", "review", "review-help", "bounds-error", "overlap"]) {
      const scene = inventory.find((item) => item.id === flow + "-" + suffix);
      assert.ok(scene, "Missing alignment/review scene " + flow + "-" + suffix);
      if (suffix === "overlap") assert.equal(scene.interaction, "check-overlap");
      const state = {
        id: scene.id,
        token: "mounted",
        elapsed: 600,
        locale: "es",
        colorScheme: "light",
        pathname: scene.route,
        step: "advancedCalibration",
        selectedAdvancedTarget: flow,
        unapplied: [],
        keyboard: false,
        isExporting: false,
        crop: { x: 30, y: 77, width: 213, height: 395 },
      };
      assertRender(scene, state, "es", "light");
      if (scene.inventory === "A11" || scene.inventory === "O06") {
        assert.throws(() => assertRender(scene, { ...state, crop: null }, "es", "light"));
      }
    }
  }
});

test("photo scenes cover every saved target, proxy hold, replacement and stable tabs", () => {
  for (const flow of flows) {
    const find = (id) => inventory.find((scene) => scene.id === flow + "-" + id);
    assert.equal(find("background").expect, "customize.pickerTitle");
    assert.equal(find("recalibrate").interaction, "recalibrate");
    assert.equal(find("preparing").expect, "customize.preparingPhoto");
    assert.equal(find("preview-busy").seeds.holdPreview, true);
    assert.equal(find("replacing").expect, "customize.replacingPhoto");
    assert.equal(find("replacement-failed").expect, "customize.replacementFailed");
    assert.ok(find("contrast").contrast);
    assert.ok(find("placement-help").seeds.isHelpOpen);
    if (flow !== "controls") {
      assert.equal(find("image-32").settings.buttonPanelOpacity, 32);
      assert.ok(find("identifiers").seeds.identifiers);
    }
    for (const locale of locales) {
      const t = translate(locale);
      const tree = ["chooseAnotherImage", "resetPosition", "exportPngs",
        ...(flow === "controls" ? [] : ["identifiersTab"])].map((key) => t("customize." + key)).join(" ");
      const scene = find("positioned");
      const state = {id: scene.id, unapplied: [], order: []};
      const preview = tree + " quick-panel-preview-stage ";
      checkScene(scene, state, preview + "60%", t);
      if (flow !== "controls") assert.throws(() => checkScene(scene, state, preview + "32%", t));
    }
  }
});

test("identifier scenes cover A5-A7, B1, C4, C5 and C7 across Button targets only", () => {
  assert.equal(inventory.some((scene) => scene.flow === "controls" && scene.inventory === "C04"), false);
  for (const flow of ["buttons", "combined"]) {
    const find = (id) => inventory.find((scene) => scene.id === flow + "-" + id);
    assert.equal(find("image-icon").settings.buttonIdentifierContentMode, "icon");
    assert.equal(find("image-none").settings.buttonIdentifierContentMode, "none");
    assert.equal(find("identifiers").seeds.identifiers, true);
    assert.equal(find("identifier-icon").settings.buttonIdentifierContentMode, "icon");
    assert.equal(find("identifier-none").settings.buttonIdentifierContentMode, "none");
    assert.equal(find("single-fixed").shape, "single-only");
    assert.equal(find("corner-fixed").shape, "corner-only");
    assert.equal(find("horizontal").seeds.isPositionSheetOpen, true);
    assert.equal(find("position-apart").settings.buttonIdentifierArrangement, "apart");
    assert.equal(find("position-apart-min").settings.horizontalIdentifierPadding, 0);
    assert.equal(find("position-apart-max").settings.horizontalIdentifierPadding, 94);
    assert.equal(find("position-apart-long").shape, "long-labels");
    assert.equal(find("position-apart-long-default").settings.horizontalIdentifierPadding, 35);
    assert.equal(find("position-both-apart").shape, "vertical");
    assert.equal(find("position-both-together").settings.buttonIdentifierArrangement, "together");
    assert.equal(find("position-both-icon").settings.buttonIdentifierContentMode, "icon");
    assert.equal(find("vertical").shape, "tall-only");
    assert.equal(find("vertical").seeds.isPositionSheetOpen, true);
    for (const locale of locales) {
      const t = translate(locale);
      const base = [
        t("customize.buttonIdentifierContentTitle"),
        t("customize.exportPngs"),
        "quick-panel-preview-stage",
      ].join(" ");
      const state = { id: flow + "-identifier-none", unapplied: [], order: [] };
      checkScene(find("identifier-none"), state, base + " " + t("customize.buttonsPhotoOnlyNote"), t);
      assert.throws(() =>
        checkScene(
          find("identifier-none"),
          state,
          base + " " + t("customize.buttonsPhotoOnlyNote") + " " + t("customize.appearanceRowTitle"),
          t,
        ),
      );
      checkScene(
        find("single-fixed"),
        { id: flow + "-single-fixed", unapplied: [], order: [] },
        base + " " + t("customize.fixedSingleCellPlacementNote") + " " + t("customize.appearanceRowTitle"),
        t,
      );
      checkScene(
        find("corner-fixed"),
        { id: flow + "-corner-fixed", unapplied: [], order: [] },
        base + " " + t("customize.fixedCornerPlacementNote") + " " + t("customize.appearanceRowTitle"),
        t,
      );
      assert.throws(() =>
        checkScene(
          find("corner-fixed"),
          { id: flow + "-corner-fixed", unapplied: [], order: [] },
          base + "\n@e9 [button] \"" + t("customize.positionRowTitle") + "\"\n" + t("customize.fixedCornerPlacementNote") + " " + t("customize.appearanceRowTitle"),
          t,
        ),
      );
    }
  }
});

test("appearance scenes cover D1-D7c, E1-E2, E4-E6, E5b and G2-G6 across Button targets", () => {
  for (const flow of ["buttons", "combined"]) {
    const find = (id) => inventory.find((scene) => scene.id === flow + "-appearance-" + id);
    for (const suffix of [
      "mixed", "pending", "matched", "restored", "restored-part", "matched-narrow", "restored-narrow",
      "dark", "light", "parts-circle", "parts-icon", "parts-label", "transparent",
      "keyboard", "invalid", "icon-only", "multirow", "overall",
      "saved-color", "zero-brightness", "icon-quick", "only", "unavailable",
    ]) {
      assert.ok(find(suffix), "Missing appearance scene " + flow + "-appearance-" + suffix);
    }
    assert.equal(find("matched-narrow").seeds.appearanceWidth, 320);
    assert.equal(find("restored-narrow").seeds.appearanceWidth, 320);
    assert.equal(find("multirow").shape, "corner-only");
    assert.equal(find("transparent").settings.buttonIdentifierAppearance.circle.opacity, 0);
    assert.equal(find("saved-color").settings.buttonIdentifierAppearance.icon.color, "#13767F");
    assert.equal(find("zero-brightness").settings.buttonIdentifierAppearance.icon.color, "#000000");
    assert.equal(find("icon-only").settings.buttonIdentifierContentMode, "icon");
    assert.equal(find("icon-quick").settings.buttonIdentifierContentMode, "icon");
    for (const locale of locales) {
      const t = translate(locale);
      const sheetBase = [
        t("customize.appearanceRowTitle"),
        t("customize.appearanceAllButtons"),
        t("customize.appearanceFullPreview"),
        t("customize.appearanceTabQuick"),
        t("customize.appearanceTabParts"),
        t("customize.appearanceRestoreDefaults"),
        t("common.cancel"),
        t("common.confirm"),
      ].join(" ");
      for (const [id, expected] of Object.entries({
        mixed: [t("customize.appearanceCustomInParts"), t("customize.appearanceMatchOpacity"),
          t("customize.appearanceOpacityByPart"), "82%", "100%", "95%"],
        pending: [t("customize.appearanceCustomInParts"), t("customize.appearanceSetOpacity"),
          t("customize.appearanceMixed"), t("customize.appearanceMatchBack")],
        matched: [t("customize.appearanceCustomInParts"), t("customize.appearanceUndo"), "70%"],
        restored: [t("customize.appearanceDefaultsRestored"), t("customize.appearanceUndo"), "70%"],
        "restored-part": [t("customize.appearanceDefaultsRestored"), t("customize.appearanceUndo"), "70%"],
      })) {
        const scene = find(id);
        const state = { id: scene.id, unapplied: [], keyboard: false };
        const base = scene.interaction === "restore"
          ? sheetBase.replace(t("customize.appearanceRestoreDefaults"), "") : sheetBase;
        checkScene(scene, state, [base, ...expected].join(" "), t);
        assert.throws(() => checkScene(scene, state, base, t));
      }
      checkScene(
        find("transparent"),
        { id: flow + "-appearance-transparent", unapplied: [], keyboard: false },
        sheetBase + " " + t("customize.appearanceOpacityHidden") + " " + t("customize.appearanceCircleHiddenHint"),
        t,
      );
      checkScene(
        find("keyboard"),
        { id: flow + "-appearance-keyboard", unapplied: [], keyboard: true },
        [
          t("customize.appearanceCircleColor"),
          t("customize.appearanceHexHelper"),
          t("common.cancel"),
          t("common.confirm"),
        ].join(" "),
        t,
      );
      checkScene(
        find("invalid"),
        { id: flow + "-appearance-invalid", unapplied: [], keyboard: true },
        [
          t("customize.appearanceCircleColor"),
          t("customize.appearanceHexInvalid"),
          t("common.cancel"),
          t("common.confirm"),
        ].join(" "),
        t,
      );
      assert.throws(() =>
        checkScene(
          find("keyboard"),
          { id: flow + "-appearance-keyboard", unapplied: [], keyboard: true },
          [
            t("customize.appearanceCircleColor"),
            t("customize.appearanceHexHelper"),
            t("customize.appearanceRestoreDefaults"),
            t("common.cancel"),
            t("common.confirm"),
          ].join(" "),
          t,
        ),
      );
      checkScene(
        find("overall"),
        { id: flow + "-appearance-overall", unapplied: [], keyboard: false },
        [
          t("customize.appearanceFullPreview"),
          t("customize.appearanceFullPreviewSubtitle"),
          t("customize.appearanceFullPreviewNote"),
          t("customize.appearanceBackToSheet"),
        ].join(" "),
        t,
      );
      checkScene(
        find("unavailable"),
        { id: flow + "-appearance-unavailable", unapplied: [], keyboard: false },
        [
          t("customize.appearanceRowTitle"),
          t("customize.appearanceAllButtons"),
          t("customize.buttonAppearanceUnavailable"),
          t("customize.buttonAppearanceUnavailableHint"),
          t("customize.appearanceTabQuick"),
          t("customize.appearanceTabParts"),
          t("customize.appearanceRestoreDefaults"),
          t("common.cancel"),
          t("common.confirm"),
        ].join(" "),
        t,
      );
    }
  }
});

test("export progress (F5) and failure recovery (F6-F7, permission denial) scenes cover all targets and locales", () => {
  for (const flow of flows) {
    const find = (id) => inventory.find((scene) => scene.id === flow + "-" + id);
    assert.equal(find("exporting").exportPhase, "capturing");
    assert.equal(find("exporting-saving").exportPhase, "saving");
    assert.equal(find("export-capture-failed").exportFailureKind, "capture");
    assert.equal(find("export-gallery-failed").exportFailureKind, "galleryPartialWrite");
    if (flow === "controls") {
      assert.equal(find("export-permission-denied").exportFailureKind, "permissionDenied");
      assert.equal(find("export-gallery-write-failed").exportFailureKind, "galleryWrite");
    }
    if (flow === "combined") {
      assert.equal(find("export-permission-denied").exportFailureKind, "permissionDenied");
    }

    const total = flow === "controls" ? 4 : flow === "buttons" ? 5 : 9;
    const completed = Math.ceil(total / 2);
    for (const locale of locales) {
      const t = translate(locale);
      for (const [suffix, phase, displayed] of [
        ["exporting", "capturing", completed],
        ["exporting-saving", "saving", total],
      ]) {
        const scene = find(suffix);
        const state = {
          id: scene.id,
          token: "mounted",
          elapsed: 600,
          locale,
          colorScheme: "dark",
          pathname: "/customize",
          step: "adjustBackground",
          selectedAdvancedTarget: flow,
          transform: { scale: 1, x: 0, y: 0 },
          keyboard: false,
          isExporting: true,
          exportProgress: { completed, phase, total },
          order: [],
          unapplied: [],
        };
        assertRender(scene, state, locale, "dark");
        const count = t("export.progressCount")
          .replace("{{completed}}", String(displayed))
          .replace("{{total}}", String(total));
        const tree = [
          t("export.progressTitle"),
          t("mode." + flow),
          t("export.creatingImages"),
          count,
          t("export.keepAppOpen"),
          "quick-panel-preview-stage",
        ].join(" ");
        checkScene(scene, state, tree, t);
        assert.throws(() => checkScene(scene, state, tree.replace(t("export.creatingImages"), ""), t));
        assert.throws(() => checkScene(scene, state, tree.replace(count, ""), t));
      }

      for (const [suffix, kind, titleKey, bodyKey] of [
        ["export-capture-failed", "capture", "export.captureFailedTitle", "export.captureFailedBody"],
        ["export-gallery-failed", "galleryPartialWrite", "export.galleryFailedTitle", "export.galleryPartialBody"],
      ]) {
        const scene = find(suffix);
        const state = {
          id: scene.id,
          token: "mounted",
          elapsed: 600,
          locale,
          colorScheme: "light",
          pathname: "/customize",
          step: "adjustBackground",
          selectedAdvancedTarget: flow,
          transform: { scale: 1, x: 0, y: 0 },
          keyboard: false,
          isExporting: false,
          exportFailure: { kind, savedCount: kind === "galleryPartialWrite" ? 1 : 0, totalCount: total },
          order: [],
          unapplied: [],
        };
        assertRender(scene, state, locale, "light");
        const tree = [t(titleKey), t(bodyKey), t("common.close"), t("export.tryAgain")].join(" ");
        checkScene(scene, state, tree, t);
        assert.throws(() => checkScene(scene, state, t(titleKey), t));
      }
    }
  }
});

test("Result (X1) and Good Lock fallback (X2) scenes cover one tile, odd/long counts, opening states and locales", () => {
  const find = (id) => inventory.find((scene) => scene.id === id);
  assert.equal(find("buttons-result-one").shape, "one");
  assert.equal(find("combined-result-bottom").interaction, "export-scroll");
  assert.equal(find("controls-good-lock-opening").seeds.isOpeningGoodLock, true);
  assert.equal(find("controls-good-lock-unavailable").seeds.isGoodLockDialogOpen, true);
  assert.equal(find("controls-store-opening").seeds.isOpeningSamsungStore, true);

  for (const locale of locales) {
    const t = translate(locale);
    const controlsOrder = ["buttonBox", "mediaPlayer", "brightness", "volume"];
    const combinedOrder = [...controlsOrder, "button-1", "button-2", "button-3", "button-4", "button-5"];

    checkScene(
      find("combined-result"),
      { id: "combined-result", pathname: "/result", exports: combinedOrder, order: combinedOrder, unapplied: [] },
      [t("export.successTitle"), "01", t("export.openGoodLock"), t("export.backHome")].join(" "),
      t,
    );
    checkScene(
      find("combined-result-bottom"),
      { id: "combined-result-bottom", pathname: "/result", exports: combinedOrder, order: combinedOrder, unapplied: [] },
      [t("export.successTitle"), "09", t("export.openGoodLock"), t("export.backHome")].join(" "),
      t,
    );
    assert.throws(() =>
      checkScene(
        find("combined-result-bottom"),
        { id: "combined-result-bottom", pathname: "/result", exports: combinedOrder, order: combinedOrder, unapplied: [] },
        [t("export.successTitle"), "01", t("export.openGoodLock"), t("export.backHome")].join(" "),
        t,
      ),
    );
    checkScene(
      find("controls-good-lock-unavailable"),
      { id: "controls-good-lock-unavailable", pathname: "/result", exports: controlsOrder, order: controlsOrder, unapplied: [] },
      [
        t("export.goodLockUnavailableTitle"),
        t("export.goodLockUnavailableDescription"),
        t("common.close"),
        t("export.openSamsungStore"),
      ].join(" "),
      t,
    );
    checkScene(
      find("controls-store-opening"),
      { id: "controls-store-opening", pathname: "/result", exports: controlsOrder, order: controlsOrder, unapplied: [] },
      [
        t("export.goodLockUnavailableTitle"),
        t("export.goodLockUnavailableDescription"),
        t("common.close"),
        t("export.openingSamsungStore"),
      ].join(" "),
      t,
    );
  }
});
