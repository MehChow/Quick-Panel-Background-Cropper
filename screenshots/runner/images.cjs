const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const sharp = require("sharp");
const hash = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
async function hasRefreshBanner(data, top) {
  // Expo's blue Fast Refresh banner can sit above an otherwise correct accessibility tree.
  const row = await sharp(data)
    .extract({ left: 0, top: top + 7, width: 1080, height: 1 })
    .removeAlpha()
    .raw()
    .toBuffer();
  let blue = 0;
  for (let i = 0; i < row.length; i += 3) if (row[i] < 75 && row[i + 1] > 100 && row[i + 2] > 195) blue++;
  return blue > 900;
}
async function reusable(file, result) {
  if (!result || !fs.existsSync(file)) return false;
  const data = fs.readFileSync(file);
  return hash(data) === result.sha256 && !(await hasRefreshBanner(data, result.state.top));
}
async function capture(device, dir, state) {
  const temp = path.join(dir, "pending.png");
  const target = path.join(dir, state.id + ".png");
  device.guard();
  try {
    device.agent("screenshot", temp, "--no-stabilize");
    device.guard();
    const data = fs.readFileSync(temp);
    const { width, height } = await sharp(data).metadata();
    if (width !== 1080 || height !== 2340 || !(state.top > 0 && state.top < 200))
      throw new Error("Unexpected dimensions or status inset");
    if (await hasRefreshBanner(data, state.top)) throw new Error("Wait for Expo refresh to finish");
    // Remove live status content on the host. Never use Android demo mode on a personal device.
    const masks = [
      {
        input: { create: { width, height: state.top, channels: 3, background: "#15151b" } },
        top: 0,
        left: 0,
      },
    ];
    if (state.keyboard) {
      if (!(state.keyboardHeight > 200)) throw new Error("Unknown keyboard dimensions");
      masks.push({
        input: { create: { width, height: 148, channels: 3, background: "#15151b" } },
        top: height - state.keyboardHeight - state.bottom,
        left: 0,
      });
    }
    const masked = await sharp(data).removeAlpha().composite(masks).png().toBuffer();
    const small = await sharp(masked).resize(108).greyscale().raw().toBuffer();
    if (Math.max(...small) - Math.min(...small) < 60) throw new Error("Empty image");
    fs.writeFileSync(target + ".tmp", masked);
    fs.renameSync(target + ".tmp", target);
    return { sha256: hash(masked), width, height };
  } finally {
    fs.rmSync(temp, { force: true });
  }
}
module.exports = { capture, hash, reusable, hasRefreshBanner };
