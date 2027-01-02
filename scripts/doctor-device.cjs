const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const DEV_PACKAGE = "com.meh_chow.quickpanelbackgroundcropper.dev";
const FIXTURES = [
  "screenshots/fixtures/quick-panel.jpeg",
  "screenshots/fixtures/background.png",
];

function parseSerial(argv) {
  const index = argv.indexOf("--serial");
  if (index !== -1 && argv[index + 1]) return argv[index + 1];
  return process.env.QPBC_SERIAL || "";
}

function runAdb(args) {
  return execFileSync("adb", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

async function isPortRunning(port) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/status`, {
      signal: AbortSignal.timeout(800),
    });
    return (await res.text()).includes("packager-status:running");
  } catch {
    return false;
  }
}

async function runDoctor(argv = process.argv.slice(2)) {
  const checks = [];
  let failed = false;
  const record = (name, ok, detail) => {
    checks.push({ name, ok, detail });
    if (!ok) failed = true;
  };

  const serial = parseSerial(argv);
  if (!serial) {
    record("serial", false, "Set QPBC_SERIAL or pass --serial IP:port (see docs/agent-device.md).");
  } else {
    try {
      const state = runAdb(["-s", serial, "get-state"]);
      record("adb-state", state === "device", `state=${state}`);
    } catch (error) {
      record("adb-state", false, `adb get-state failed (${error.message.split(/\r?\n/)[0]})`);
    }

    if (!failed) {
      try {
        const model = runAdb(["-s", serial, "shell", "getprop", "ro.product.model"]);
        record("device-model", Boolean(model), model || "unknown");
      } catch {
        record("device-model", false, "Unable to read ro.product.model");
      }

      try {
        const pkgPath = runAdb(["-s", serial, "shell", "pm", "path", DEV_PACKAGE]);
        record("qpbc-dev", pkgPath.includes("package:"), pkgPath ? "installed" : "not installed");
      } catch {
        record("qpbc-dev", false, `${DEV_PACKAGE} is not installed`);
      }

      try {
        const reverse = runAdb(["-s", serial, "reverse", "--list"]);
        const has8081 = reverse.includes("tcp:8081");
        const has8173 = reverse.includes("tcp:8173");
        checks.push({
          name: "adb-reverse",
          ok: true,
          detail: `8081=${has8081 ? "mapped" : "unmapped"}, 8173=${has8173 ? "mapped" : "free"}`,
        });
      } catch {
        record("adb-reverse", false, "Unable to list ADB reverse mappings");
      }
    }
  }

  const captureBusy = await isPortRunning(8173);
  record(
    "capture-metro-8173",
    !captureBusy,
    captureBusy ? "Port 8173 already running a Metro server; close previous capture session." : "free",
  );

  for (const fixture of FIXTURES) {
    const exists = fs.existsSync(path.resolve(fixture));
    record(`fixture:${path.basename(fixture)}`, exists, exists ? "present" : `missing ${fixture}`);
  }

  return { ok: !failed, checks };
}

if (require.main === module) {
  runDoctor()
    .then(({ ok, checks }) => {
      for (const c of checks) {
        console.log(`${c.ok ? "[OK]" : "[FAIL]"} ${c.name}: ${c.detail}`);
      }
      if (!ok) process.exitCode = 1;
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}

module.exports = { parseSerial, runDoctor };
