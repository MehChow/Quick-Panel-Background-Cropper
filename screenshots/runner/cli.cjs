const { spawn } = require("node:child_process");
const path = require("node:path");
const fs = require("node:fs");
const { setTimeout: delay } = require("node:timers/promises");
const { audit } = require("./inventory.cjs");

async function ready() {
  try {
    return (
      (await (await fetch("http://127.0.0.1:8173/status", { signal: AbortSignal.timeout(1000) })).text()) ===
      "packager-status:running"
    );
  } catch {
    return false;
  }
}
async function main() {
  audit();
  const args = process.argv.slice(2);
  if (!args.includes("--run")) args.push("--run", new Date().toISOString().replace(/[:.]/g, "-"));
  if (!args.includes("--serial") && !process.env.QPBC_SERIAL)
    throw new Error("Use --serial IP:port or set QPBC_SERIAL");
  let server;
  try {
    if (await ready())
      throw new Error("Port 8173 already has a Metro server. Close the previous screenshot session first.");
    {
      fs.mkdirSync(".screenshot-results", { recursive: true });
      const fd = fs.openSync(".screenshot-results/metro.log", "w");
      server = spawn(
        process.execPath,
        [
          path.resolve("node_modules/expo/bin/cli"),
          "start",
          "--dev-client",
          "--localhost",
          "--port",
          "8173",
          "--scheme",
          "quickpanelbackgroundcropper-dev",
        ],
        {
          windowsHide: true,
          stdio: ["ignore", fd, fd],
          env: {
            ...process.env,
            CI: "1",
            APP_VARIANT: "dev",
            QPBC_CAPTURE: "1",
            NODE_ENV: "development",
            NODE_OPTIONS: [process.env.NODE_OPTIONS, "--dns-result-order=ipv4first"]
              .filter(Boolean)
              .join(" "),
          },
        },
      );
      fs.closeSync(fd);
      const deadline = Date.now() + 90000;
      while (!(await ready())) {
        if (server.exitCode !== null || Date.now() > deadline)
          throw new Error("Capture Metro unavailable. Check .screenshot-results/metro.log");
        await delay(600);
      }
    }
    const runner = spawn(process.execPath, [require.resolve("./run.cjs"), ...args], {
      windowsHide: true,
      stdio: "inherit",
    });
    process.exitCode = await new Promise((resolve, reject) =>
      runner.once("error", reject).once("exit", (code) => resolve(code ?? 1)),
    );
  } finally {
    if (server?.exitCode === null) server.kill();
  }
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
