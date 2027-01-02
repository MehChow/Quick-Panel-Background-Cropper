const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");
const pkg = "com.meh_chow.quickpanelbackgroundcropper.dev";
// SDK 58 process-only flag keeps the dev tools button off the Help hit area.
const url = "quickpanelbackgroundcropper-dev://expo-development-client/?url=http%3A%2F%2F127.0.0.1%3A8173&__expo_disable_fab=1";
function run(bin, args) {
  return execFileSync(bin, args, {
    encoding: "utf8",
    timeout: bin === "adb" ? 12000 : 60000,
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 4 * 1024 * 1024,
  }).trim();
}
function device(serial) {
  if (!serial || !/^[\w.:-]+$/.test(serial)) throw new Error("Specify --serial IP:port for the paired S25+");
  const cli =
    process.platform === "win32"
      ? path.join(process.env.APPDATA, "npm/node_modules/agent-device/bin/agent-device.mjs")
      : null;
  const adb = (...args) => run("adb", ["-s", serial, ...args]);
  const agent = (...args) =>
    run(cli ? process.execPath : "agent-device", [...(cli ? [cli] : []), ...args, "--session", "qpbc-s25"]);
  function guard() {
    const focus = adb("shell", "dumpsys window displays | grep mCurrentFocus");
    if (!focus.includes(pkg + "/") && !focus.includes(pkg + "}")) throw new Error("QPBC Dev is not in focus");
  }
  const added = [];
  let launched = false;
  async function open() {
    if (!/^SM-S936/.test(adb("shell", "getprop", "ro.product.model")))
      throw new Error("Requires a Galaxy S25+");
    const info = adb("shell", "dumpsys", "package", pkg);
    if (!info.includes("Package [" + pkg + "]") || !/pkgFlags=\[.*DEBUGGABLE/.test(info))
      throw new Error("Missing QPBC Dev");
    const manifest = await (
      await fetch("http://127.0.0.1:8173/", {
        headers: { "expo-platform": "android", accept: "application/expo+json" },
      })
    ).json();
    if (manifest.extra?.expoClient?.name !== "QPBC dev") throw new Error("Wrong Metro variant");
    const existing = adb("reverse", "--list");
    for (const port of ["8173", "8174"]) {
      const old = existing.split("\n").find((line) => line.split(/\s+/)[1] === "tcp:" + port);
      if (old) {
        if (old.split(/\s+/)[2] !== "tcp:" + port) throw new Error("Port already forwarded: " + port);
        continue;
      }
      adb("reverse", "--no-rebind", "tcp:" + port, "tcp:" + port);
      added.push(port);
    }
    agent(
      "open",
      pkg,
      url,
      "--serial",
      serial,
      "--platform",
      "android",
      "--no-test-ime",
      "--no-record",
      "--relaunch",
    );
    launched = true;
    await delay(800);
  }
  function colorScheme() {
    const mode = adb("shell", "cmd", "uimode", "night").toLowerCase();
    if (mode.includes("night mode: yes")) return "dark";
    if (mode.includes("night mode: no")) return "light";
    throw new Error("Unable to determine device color scheme: " + mode);
  }
  function snapshot() {
    guard();
    const tree = agent("snapshot", "--force-full");
    if (!tree.includes("App: " + pkg)) throw new Error("Unexpected app");
    return tree;
  }
  function finish() {
    if (launched) {
      try {
        agent("close", pkg);
      } catch {
        console.warn("Could not close QPBC Dev");
      }
    }
    for (const port of added) {
      try {
        adb("reverse", "--remove", "tcp:" + port);
      } catch {
        console.warn("Reverse still in place for " + port);
      }
    }
  }
  return { open, guard, colorScheme, snapshot, agent, finish };
}
function diagnose(root, id, attempt, message, tree) {
  const fs = require("node:fs");
  const dir = path.join(root, "diagnostics");
  fs.mkdirSync(dir, { recursive: true });
  const evidence = tree
    .split("\n")
    .filter((line) => line.includes("@e") && !line.match(/@e[1-8] /))
    .slice(-35);
  fs.writeFileSync(path.join(dir, id + "-" + attempt + ".txt"), [message, ...evidence].join("\n"));
}
module.exports = { device, pkg, diagnose };
