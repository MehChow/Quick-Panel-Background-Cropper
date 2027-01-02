const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const sharp = require("sharp");
const { inventory, locales, colorSchemes } = require("../inventory.ts");
const { hash } = require("./images.cjs");
const { assertRender } = require("./identity.cjs");

const defaultRoot = path.resolve(".screenshot-results");
function locate(name, locale, colorScheme, resultsRoot = defaultRoot) {
  if (
    !name ||
    !/^[\w-]+$/.test(name) ||
    !locales.includes(locale) ||
    !colorSchemes.includes(colorScheme)
  ) {
    throw new Error("Invalid run, locale or color scheme");
  }
  return path.join(resultsRoot, name, colorScheme, locale);
}

// Secondary evidence only. A one-pixel displacement still appears in the raw diff.
function nearby(source, other, offset, x, y, width, height) {
  for (let row = Math.max(0, y - 1); row <= Math.min(y + 1, height - 1); row++) {
    for (let col = Math.max(0, x - 1); col <= Math.min(x + 1, width - 1); col++) {
      const target = (row * width + col) * 3;
      if (
        Math.abs(source[offset] - other[target]) <= 12 &&
        Math.abs(source[offset + 1] - other[target + 1]) <= 12 &&
        Math.abs(source[offset + 2] - other[target + 2]) <= 12
      )
        return true;
    }
  }
  return false;
}

async function compare(before, after, out) {
  const read = (file) =>
    sharp(file).removeAlpha().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true });
  const [a, b] = await Promise.all([read(before), read(after)]);
  const { width, height, channels } = b.info;
  if (width !== a.info.width || height !== a.info.height || channels !== 3)
    throw new Error("Different frame dimensions");
  let changed = 0,
    exact = 0,
    minX = width,
    minY = height,
    maxX = 0,
    maxY = 0;
  let maxDelta = 0,
    withinOnePixel = 0;
  const pixels = Buffer.from(b.data);
  for (let i = 0; i < pixels.length; i += 3) {
    const distance = Math.max(
      Math.abs(a.data[i] - pixels[i]),
      Math.abs(a.data[i + 1] - pixels[i + 1]),
      Math.abs(a.data[i + 2] - pixels[i + 2]),
    );
    maxDelta = Math.max(maxDelta, distance);
    if (distance) exact++;
    if (distance > 12) {
      const x = (i / 3) % width,
        y = Math.floor(i / 3 / width);
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
      changed++;
      if (nearby(a.data, b.data, i, x, y, width, height) && nearby(b.data, a.data, i, x, y, width, height)) {
        withinOnePixel++;
      }
      pixels[i] = 255;
      pixels[i + 1] = 94;
      pixels[i + 2] = 95;
    } else if (distance) {
      pixels[i] = 117;
      pixels[i + 1] = 151;
      pixels[i + 2] = 231;
    } else {
      const gray = Math.round((pixels[i] + pixels[i + 1] + pixels[i + 2]) / 10);
      pixels[i] = 16 + gray;
      pixels[i + 1] = 19 + gray;
      pixels[i + 2] = 25 + gray;
    }
  }
  if (exact) await sharp(pixels, { raw: { width, height, channels } }).png().toFile(out);
  return {
    changed,
    exact,
    maxDelta,
    withinOnePixel,
    pixels: width * height,
    percent: (100 * changed) / (width * height),
    bounds: changed ? [minX, minY, maxX, maxY] : null,
  };
}
function readRun(dir) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, "run.json"), "utf8"));
  if (
    new Set(data.expected).size !== data.expected.length ||
    data.expected.some((id) => !/^[-\w]+$/.test(id))
  ) {
    throw new Error("Invalid checkpoint IDs");
  }
  return data;
}
function checkedFile(dir, run, id) {
  const file = path.join(dir, "images", id + ".png");
  if (!run.results[id] || !fs.existsSync(file)) return null;
  if (hash(fs.readFileSync(file)) !== run.results[id].sha256) throw new Error("Hash mismatch in " + file);
  return file;
}
async function report({ run, baseline, locale = "en", colorScheme = "dark", resultsRoot = defaultRoot }) {
  const dir = locate(run, locale, colorScheme, resultsRoot),
    current = readRun(dir);
  const priorDir = baseline && locate(baseline, locale, colorScheme, resultsRoot);
  if (priorDir === dir) throw new Error("Choose a different comparison run");
  const prior = priorDir && readRun(priorDir);
  if (
    current.name !== run ||
    current.locale !== locale ||
    current.colorScheme !== colorScheme ||
    (prior &&
      (prior.name !== baseline ||
        prior.locale !== locale ||
        prior.colorScheme !== colorScheme))
  ) {
    throw new Error("Run metadata mismatch");
  }
  const relative = (file) => file && path.relative(dir, file).replaceAll("\\", "/");
  const rows = [],
    groups = new Map();
  fs.mkdirSync(path.join(dir, "diff"), { recursive: true });
  fs.mkdirSync(path.join(dir, "thumbs"), { recursive: true });
  for (const id of current.expected) {
    const scene = inventory.find((s) => s.id === id);
    const row = { id, flow: scene?.flow ?? "other", category: scene?.inventory ?? "other" };
    rows.push(row);
    const after = checkedFile(dir, current, id);
    const before = prior && checkedFile(priorDir, prior, id);
    row.before = relative(before);
    if (!after) {
      row.status = current.failures[id] ? "failed" : "missing";
      continue;
    }
    const { sha256, state } = current.results[id];
    if (scene) assertRender(scene, state, locale, colorScheme);
    if (
      state.locale !== locale ||
      state.colorScheme !== colorScheme ||
      state.id !== id ||
      state.unapplied.length
    ) {
      throw new Error("Unverified render " + id);
    }
    if (!groups.has(sha256)) groups.set(sha256, []);
    groups.get(sha256).push(id);
    row.image = relative(after);
    row.thumb = "thumbs/" + id + ".webp";
    await sharp(after).resize(360).webp({ quality: 88 }).toFile(path.join(dir, row.thumb));
    if (!before) row.status = prior ? "new" : "captured";
    else if (prior.results[id].sha256 === sha256) row.status = "identical";
    else {
      const out = path.join(dir, "diff", id + ".png");
      Object.assign(row, await compare(before, after, out));
      row.status = row.changed ? "changed" : row.exact ? "subtle" : "identical";
      if (row.exact) row.diff = relative(out);
    }
  }
  const duplicates = [...groups.values()].filter((ids) => ids.length > 1);
  const counts = {};
  for (const row of rows) counts[row.status] = (counts[row.status] ?? 0) + 1;
  const coverage = {
    run,
    locale,
    colorScheme,
    baseline,
    counts,
    duplicates,
    rows,
    missingFromSelection: inventory.filter((s) => !current.expected.includes(s.id)).map((s) => s.id),
    removed: prior?.expected.filter((id) => !inventory.some((s) => s.id === id)) ?? [],
  };
  const json = JSON.stringify(coverage, null, 2);
  fs.writeFileSync(path.join(dir, "coverage.json"), json);
  const template = fs.readFileSync(path.join(path.dirname(module.filename), "gallery.html"), "utf8");
  fs.writeFileSync(
    path.join(dir, "index.html"),
    template.replace("/*DATA*/", () => json.replaceAll("<", "\\u003c")),
  );
  console.log(path.join(dir, "index.html"), counts, duplicates.length + " identical groups");
  return coverage;
}
module.exports = { compare, report, locate };
if (require.main === module) {
  const { values } = parseArgs({
    options: {
      run: { type: "string" },
      baseline: { type: "string" },
      locale: { type: "string" },
      scheme: { type: "string" },
    },
  });
  report({ ...values, colorScheme: values.scheme })
    .then(({ counts }) => {
      if (counts.failed || counts.missing) process.exitCode = 1;
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
