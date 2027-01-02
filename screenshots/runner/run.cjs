const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const { setTimeout: delay } = require("node:timers/promises");
const { inventory, locales, colorSchemes } = require("../inventory.ts");
const { device, diagnose } = require("./device.cjs");
const { bridge } = require("./bridge.cjs");
const { actions, checkScene } = require("./actions.cjs");
const { hash, capture, reusable } = require("./images.cjs");
const { journeys } = require("./journeys.cjs");
const { report, locate } = require("./report.cjs");
const { fingerprint } = require("./inventory.cjs");
const { assertRender } = require("./identity.cjs");

const { values: args } = parseArgs({
  options: {
    serial: { type: "string" },
    locale: { type: "string", default: "en" },
    scheme: { type: "string" },
    run: { type: "string" },
    ids: { type: "string" },
    flow: { type: "string" },
    resume: { type: "boolean" },
    retries: { type: "string", default: "1" },
    limit: { type: "string" },
    diagnose: { type: "boolean" },
    journeys: { type: "boolean" },
    baseline: { type: "string" },
    group: { type: "string" },
  },
});
const locale = args.locale;
const requestedScheme = args.scheme;
const name = args.run || new Date().toISOString().replace(/[:.]/g, "-");
if (
  !/^[a-zA-Z0-9_-]+$/.test(name) ||
  !locales.includes(locale) ||
  (requestedScheme && !colorSchemes.includes(requestedScheme))
) {
  throw new Error("Invalid run name, language or color scheme");
}
if (!/^[0-5]$/.test(args.retries) || (args.limit && !/^[1-9]\d*$/.test(args.limit)))
  throw new Error("Invalid retry or checkpoint limit");
const ids = args.ids?.split(",");
const scenes = inventory.filter(
  (scene) =>
    (!ids || ids.includes(scene.id)) &&
    (!args.flow || args.flow === scene.flow) &&
    (!args.group || scene.inventory === args.group),
);
if (!scenes.length || (ids && ids.length !== scenes.length)) throw new Error("Invalid screenshot selection");
const signature = hash(JSON.stringify(scenes));

async function main() {
  const dev = device(args.serial || process.env.QPBC_SERIAL);
  const activeScheme = dev.colorScheme();
  if (requestedScheme && activeScheme !== requestedScheme) {
    throw new Error(
      "Device color scheme mismatch: device is " + activeScheme + ", expected " + requestedScheme,
    );
  }
  const colorScheme = requestedScheme || activeScheme;
  const root = locate(name, locale, colorScheme);
  const directory = path.join(root, "images");
  const checkpoint = path.join(root, "run.json");
  const save = (record) => {
    fs.writeFileSync(checkpoint + ".tmp", JSON.stringify(record, null, 2));
    fs.renameSync(checkpoint + ".tmp", checkpoint);
  };

  if (
    args.baseline &&
    (args.baseline === name ||
      !fs.existsSync(path.join(locate(args.baseline, locale, colorScheme), "run.json")))
  ) {
    throw new Error("Select a different existing baseline in the same color scheme and locale");
  }
  if (!args.journeys && fs.existsSync(checkpoint) !== Boolean(args.resume))
    throw new Error("Choose a new run or specify --resume with an existing run");

  if (args.journeys) {
    if (args.ids || args.group || args.limit || args.baseline || args.flow === "shared") {
      throw new Error("Select journeys by customization flow, color scheme and locale only");
    }
    const existing = fs.existsSync(path.join(root, "journeys.json"));
    if (existing !== Boolean(args.resume))
      throw new Error("Choose a new journey name or use --resume with an existing journey");
    fs.mkdirSync(root, { recursive: true });
    const link = await bridge();
    try {
      await dev.open();
      await journeys(dev, link, root, { ...args, colorScheme });
    } finally {
      dev.finish();
      link.close();
    }
    return;
  }
  const record = args.resume
    ? JSON.parse(fs.readFileSync(checkpoint))
    : {
        name,
        locale,
        colorScheme,
        signature,
        started: new Date(),
        expected: scenes.map((s) => s.id),
        results: {},
        failures: {},
        attempts: [],
      };
  if (
    record.signature !== signature ||
    record.name !== name ||
    record.locale !== locale ||
    record.colorScheme !== colorScheme ||
    JSON.stringify(record.expected) !== JSON.stringify(scenes.map((s) => s.id))
  ) {
    throw new Error("Selection, locale or color scheme changed during this run");
  }
  const source = fingerprint();
  if (record.source && record.source !== source)
    throw new Error("Source or fixtures changed. Choose a new run name.");
  record.source = source;
  fs.mkdirSync(directory, { recursive: true });
  const pending = [];
  for (const scene of scenes) {
    const file = path.join(directory, scene.id + ".png");
    const result = record.results[scene.id];
    if (await reusable(file, result)) {
      assertRender(scene, result.state, locale, colorScheme);
      continue;
    }
    delete record.results[scene.id];
    pending.push(scene);
  }
  if (!pending.length) {
    record.finished ??= new Date();
    save(record);
    return report({ run: name, baseline: args.baseline, locale, colorScheme });
  }
  delete record.finished;
  save(record);
  const link = await bridge();
  let processed = 0;
  try {
    await dev.open();
    const { t, interact } = actions(dev, link, locale);
    for (const scene of pending) {
      const { id } = scene;
      if (processed >= Number(args.limit)) break;
      const start = Date.now();
      for (let attempt = 0; attempt <= Number(args.retries); attempt++) {
        let tree = "";
        try {
          await link.show(scene, locale, processed === 0 ? 80000 : 13000);
          tree = dev.snapshot();
          if (scene.interaction) {
            await interact(scene, tree);
            tree = dev.snapshot();
          }
          const state = await link.wait((s) => s.unapplied.length === 0 && s.elapsed >= 550, 3200);
          assertRender(scene, state, locale, colorScheme);
          checkScene(scene, state, tree, t);
          const image = await capture(dev, directory, state);
          const final = await link.wait((s) => s.elapsed > state.elapsed, 1800);
          assertRender(scene, final, locale, colorScheme);
          record.results[id] = { ...image, state, duration: Date.now() - start };
          delete record.failures[id];
          console.log(
            Object.keys(record.results).length + "/" + scenes.length,
            id,
            colorScheme,
            locale,
            Date.now() - start + "ms",
          );
          break;
        } catch (error) {
          const message = error.message.slice(0, 600);
          record.failures[id] = message;
          record.attempts.push({ id, attempt, message, at: new Date() });
          console.log("FAIL", id, message);
          if (args.diagnose) diagnose(root, id, attempt, message, tree);
          save(record);
          if (!link.connected() || message.includes("not in focus"))
            throw new Error("Capture interrupted. Resume after restoring QPBC Dev.");
          await delay(450);
        }
      }
      processed++;
      save(record);
    }
    if (Object.keys(record.results).length !== scenes.length) process.exitCode = 1;
    else record.finished = new Date();
    save(record);
  } finally {
    dev.finish();
    link.close();
    await report({ run: name, baseline: args.baseline, locale, colorScheme });
  }
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
