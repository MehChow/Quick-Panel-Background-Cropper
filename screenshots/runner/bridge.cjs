const http = require("node:http");
const { randomUUID } = require("node:crypto");
const { setTimeout: delay } = require("node:timers/promises");

async function bridge() {
  let job,
    state,
    lastSeen = 0;
  const pending = new Set();
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    if (req.method === "GET" && url.pathname === "/next") {
      lastSeen = Date.now();
      if (job && url.searchParams.get("after") !== job.token) return res.end(JSON.stringify(job));
      pending.add(res);
      const timer = setTimeout(() => res.writeHead(204).end(), 3000);
      res.on("close", () => {
        clearTimeout(timer);
        pending.delete(res);
      });
    } else if (req.method === "POST" && url.pathname === "/state") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
        if (body.length > 8192) req.destroy();
      });
      req.on("end", () => {
        try {
          const value = JSON.parse(body);
          if (job && value.token === job.token) {
            state = value;
            lastSeen = Date.now();
          }
          res.writeHead(204).end();
        } catch {
          res.writeHead(400).end();
        }
      });
    } else res.writeHead(404).end();
  });
  await new Promise((resolve, reject) => server.once("error", reject).listen(8174, "127.0.0.1", resolve));
  async function wait(check, timeout = 10000) {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      if (state?.error) throw new Error(state.error);
      if (state && Date.now() - lastSeen < 1800 && check(state)) return state;
      await delay(80);
    }
    throw new Error("No matching render for " + job?.id + ": " + JSON.stringify(state ?? "offline"));
  }
  async function show(scene, locale, timeout) {
    state = null;
    job = { id: scene.id, locale, token: randomUUID() };
    for (const res of pending) res.end(JSON.stringify(job));
    return wait(
      (s) => s.id === scene.id && s.pathname === scene.route && s.locale === locale && s.elapsed >= 550,
      timeout,
    );
  }
  return {
    show,
    wait,
    connected: () => Date.now() - lastSeen < 4000,
    close() {
      server.close();
      server.closeAllConnections();
    },
  };
}
module.exports = { bridge };
