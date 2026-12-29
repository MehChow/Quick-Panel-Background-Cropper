const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { Script } = require("node:vm");
const { parseArgs } = require("node:util");
const { audit } = require("./inventory.cjs");
const { locate } = require("./report.cjs");
const { assertRender } = require("./identity.cjs");
const { hash, reusable } = require("./images.cjs");
const { colorSchemes, locales } = require("../inventory.ts");

function load(dir, name) {
  return JSON.parse(fs.readFileSync(path.join(dir, name + ".json"), "utf8"));
}
async function validate({
  run,
  locale = "en",
  colorScheme = "dark",
  partial,
  repeat,
  journeys,
  checkpoint,
  resultsRoot,
}) {
  assert.ok(locales.includes(locale), "Invalid locale " + locale);
  assert.ok(colorSchemes.includes(colorScheme), "Invalid color scheme " + colorScheme);
  const { scenes, journeys: paths } = audit();
  const dir = locate(run, locale, colorScheme, resultsRoot);
  const record = load(dir, "run");
  const gallery = load(dir, "coverage");
  assert.equal(record.name, run);
  assert.equal(gallery.run, run);
  assert.equal(gallery.locale, locale);
  assert.equal(record.locale, locale);
  assert.equal(gallery.colorScheme, colorScheme, "Gallery color scheme mismatch");
  assert.equal(record.colorScheme, colorScheme, "Run color scheme mismatch");
  const chosen = partial ? scenes.filter((s) => record.expected.includes(s.id)) : scenes;
  assert.ok(chosen.length && record.finished, "Run is incomplete");
  assert.deepEqual(
    record.expected,
    chosen.map((s) => s.id),
  );
  assert.deepEqual(record.failures, {});
  assert.equal(record.signature, hash(JSON.stringify(chosen)), "Inventory changed");
  assert.deepEqual(
    gallery.rows.map((r) => r.id),
    record.expected,
  );
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  new Script(code);
  assert.ok(code.includes(JSON.stringify(gallery, null, 2).replaceAll("<", "\\u003c")), "Stale gallery");
  const tokens = new Set();
  const prior =
    (repeat || gallery.baseline) &&
    gallery.baseline &&
    load(locate(gallery.baseline, locale, colorScheme, resultsRoot), "run");
  if (prior) {
    assert.notEqual(prior.name, record.name);
    assert.equal(prior.locale, record.locale, "Baseline locale mismatch");
    assert.equal(prior.colorScheme, record.colorScheme, "Baseline color scheme mismatch");
    if (repeat) {
      assert.equal(prior.source, record.source);
      assert.equal(prior.signature, record.signature);
      assert.deepEqual(prior.expected, record.expected);
    }
  }
  const frames = [];
  for (const [index, scene] of chosen.entries()) {
    const { id } = scene;
    const row = gallery.rows[index];
    const result = record.results[id];
    assertRender(scene, result.state, locale, colorScheme);
    if (scene.inventory === "O09") {
      const outer = record.results[scene.flow + "-outer"];
      if (outer) assert.deepEqual(result.state.crop, outer.state.crop, "Peek crop differs from S4");
      const partialSelection = record.results[scene.flow + "-controls-some"];
      if (partialSelection && id.endsWith("-controls-preview")) {
        assert.deepEqual(result.state.enabledControls, partialSelection.state.enabledControls, "Peek changed selection");
      }
      const buttonSelection = record.results[scene.flow + "-buttons"];
      if (buttonSelection && id.endsWith("-buttons-preview")) {
        assert.deepEqual(result.state.selectedButtons, buttonSelection.state.selectedButtons, "Peek changed Button selection");
      }
    }
    assert.ok(!tokens.has(result.state.token), "Repeated acknowledgement");
    tokens.add(result.state.token);
    assert.equal(row.image, "images/" + id + ".png");
    assert.ok(await reusable(path.join(dir, row.image), result), "Invalid frame " + id);
    assert.ok(row.thumb && fs.existsSync(path.join(dir, row.thumb)));
    if (row.exact) assert.ok(row.diff && fs.existsSync(path.join(dir, row.diff)));
    if (prior && repeat) {
      const before = prior.results[id];
      assert.ok(
        row.before && (await reusable(path.join(dir, row.before), before)),
        "Invalid reference " + id,
      );
      assertRender(scene, before.state, locale, colorScheme);
      assert.notEqual(result.state.token, before.state.token);
      assert.deepEqual(result.state.transform, before.state.transform, "Placement changed for " + id);
      if (before.sha256 === result.sha256) assert.equal(row.status, "identical");
      else assert.ok(["changed", "subtle", "identical"].includes(row.status) && row.exact >= 0);
      if (row.status !== "identical")
        frames.push({
          id,
          status: row.status,
          exact: row.exact,
          changed: row.changed,
          bounds: row.bounds,
          maxDelta: row.maxDelta,
          withinOnePixel: row.withinOnePixel,
          percent: row.percent,
        });
    }
  }
  const evidence = { run, locale, colorScheme, validated: tokens.size, counts: gallery.counts };
  if (prior && repeat) {
    const totalPixels = chosen.reduce(
      (sum, { id }) => sum + record.results[id].width * record.results[id].height,
      0,
    );
    const exactDifferences = frames.reduce((sum, row) => sum + row.exact, 0);
    const aboveThreshold = frames.reduce((sum, row) => sum + row.changed, 0);
    Object.assign(evidence, {
      baseline: prior.name,
      matchingTransforms: true,
      placements: chosen
        .filter((s) => s.id.endsWith("-positioned"))
        .map(({ id }) => ({ id, transform: record.results[id].state.transform })),
      totalPixels,
      exactDifferences,
      aboveThreshold,
      differences: frames,
    });
  }
  if (checkpoint) {
    const saved = load(dir, "first-checkpoint");
    const ids = Object.keys(saved.results);
    assert.ok(ids.length && ids.length < tokens.size);
    for (const id of ids) assert.deepEqual(saved.results[id], record.results[id]);
    evidence.resumedWithoutRecapture = ids;
  }
  if (journeys) {
    const journeyDir = locate(journeys, locale, colorScheme, resultsRoot);
    assert.deepEqual(load(journeyDir, "journey-source"), { locale, colorScheme, flow: "all", source: record.source });
    const verified = load(journeyDir, "journeys");
    assert.deepEqual(
      verified.map((v) => v.id),
      paths,
    );
    for (const result of verified) {
      assert.ok(!result.error && result.steps.length && result.route);
      assert.equal(result.locale, locale, "Journey locale mismatch");
      assert.equal(result.colorScheme, colorScheme, "Journey color scheme mismatch");
      if (result.id.endsWith("-new")) {
        assert.equal(result.route, "/result");
        assert.ok(result.exports?.length);
      } else {
        assert.equal(result.route, "/customize", "Saved layout was not restored after Leave");
      }
    }
    evidence.journeys = verified.map((item) => ({ id: item.id, taps: item.steps.length }));
  }
  fs.writeFileSync(path.join(dir, "validation.json"), JSON.stringify(evidence, null, 2));
  console.log(
    run,
    colorScheme,
    locale,
    tokens.size,
    "verified",
    gallery.counts,
    frames.length,
    "differences for review",
  );
  return evidence;
}
module.exports = { validate };
if (require.main === module) {
  const { values } = parseArgs({
    options: {
      run: { type: "string" },
      locale: { type: "string" },
      scheme: { type: "string" },
      partial: { type: "boolean" },
      repeat: { type: "boolean" },
      journeys: { type: "string" },
      checkpoint: { type: "boolean" },
    },
  });
  validate({ ...values, colorScheme: values.scheme }).catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
