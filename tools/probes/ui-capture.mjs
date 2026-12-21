/**
 * tools/probes/ui-capture.mjs - viewport screenshots and layout metrics for the
 * UI redesign, driven by a headless Chrome this script starts itself.
 *
 * Why not the existing probes: they attach to a Chrome already listening on
 * :9222, which is fine for a developer's desktop but useless in a CI-style run
 * and cannot set an exact viewport. This probe owns its browser, sets device
 * metrics per breakpoint, and writes both a viewport shot and a full-page shot.
 *
 * Usage:
 *   node tools/probes/ui-capture.mjs [url] [outDir] [prefix]
 *
 * Defaults: http://127.0.0.1:8123/ , docs/ui-redesign/screenshots , before
 *
 * Output:
 *   <outDir>/<prefix>-<name>.png          viewport shot
 *   <outDir>/<prefix>-<name>-full.png     full page
 *   <outDir>/<prefix>-metrics.json        measurements + console errors
 *
 * Like every probe in this folder it prints JSON and exits 0 even when a check
 * fails; read the report.
 */

import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME =
  process.env.CHROME_PATH ||
  "C:/Program Files/Google/Chrome/Application/chrome.exe";

const url = process.argv[2] || "http://127.0.0.1:8123/";
const outDir = process.argv[3] || path.join("docs", "ui-redesign", "screenshots");
const prefix = process.argv[4] || "before";

const VIEWPORTS = [
  { name: "desktop-1920", width: 1920, height: 1080 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "laptop-1280", width: 1280, height: 800 },
  { name: "laptop-1024", width: 1024, height: 768 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-430", width: 430, height: 932 },
  { name: "mobile-375", width: 375, height: 812 },
  { name: "mobile-320", width: 320, height: 640 }
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

if (!existsSync(CHROME)) {
  console.log(JSON.stringify({ error: `Chrome not found at ${CHROME}` }));
  process.exit(0);
}

mkdirSync(outDir, { recursive: true });

const profileDir = mkdtempSync(path.join(os.tmpdir(), "ui-capture-"));
const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profileDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "--disable-background-networking",
    "--hide-scrollbars",
    "--force-color-profile=srgb",
    "--window-size=1920,1080",
    "about:blank"
  ],
  { stdio: "ignore" }
);

/** DevToolsActivePort carries the port and the browser websocket path. */
async function readDevToolsEndpoint() {
  const file = path.join(profileDir, "DevToolsActivePort");

  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (existsSync(file)) {
      const [port, wsPath] = readFileSync(file, "utf8").split(/\r?\n/);
      if (port) return { port: Number(port), wsPath: wsPath || "/devtools/browser" };
    }
    await sleep(100);
  }

  throw new Error("Chrome did not expose a DevTools port.");
}

const { port, wsPath } = await readDevToolsEndpoint();
const wsUrl = `ws://127.0.0.1:${port}${wsPath}`;
const socket = new WebSocket(wsUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

let messageId = 0;
const pending = new Map();
const consoleErrors = [];

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);

  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
    return;
  }

  if (message.method === "Runtime.exceptionThrown") {
    consoleErrors.push(message.params.exceptionDetails.text);
  }

  if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
    consoleErrors.push(
      message.params.args.map((arg) => arg.value ?? arg.description ?? "").join(" ")
    );
  }
});

function send(method, params = {}, sessionId) {
  messageId += 1;
  const id = messageId;
  const payload = { id, method, params };
  if (sessionId) payload.sessionId = sessionId;
  socket.send(JSON.stringify(payload));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

const { targetId } = await send("Target.createTarget", { url: "about:blank" });
const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });

await send("Page.enable", {}, sessionId);
await send("Runtime.enable", {}, sessionId);
await send("Network.enable", {}, sessionId);

/**
 * Measurements that describe the layout rather than the design: they catch
 * horizontal overflow, a wrapped header, an oversized hero and clipped cards.
 */
const MEASURE_SCRIPT = `(() => {
  const rect = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
  };
  const header = document.querySelector("#site-header");
  const nav = document.querySelector("#site-navigation");
  const brand = document.querySelector(".site-brand");
  const actions = document.querySelector(".site-header__actions");
  const heroName = document.querySelector(".profile-hero__name");
  const hero = document.querySelector(".profile-hero");
  const card = document.querySelector(".profile-card");
  const container = document.querySelector("#profile .container");
  const dock = document.querySelector(".tools-dock");
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const rows = new Set(navLinks.map((link) => Math.round(link.getBoundingClientRect().top)));
  const overflowing = [...document.querySelectorAll("body *")]
    .filter((el) => {
      const style = getComputedStyle(el);
      if (style.position === "fixed") return false;
      return el.getBoundingClientRect().right > document.documentElement.clientWidth + 1;
    })
    .slice(0, 8)
    .map((el) => el.className || el.tagName);
  return {
    viewport: { w: innerWidth, h: innerHeight },
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    header: rect(header),
    nav: rect(nav),
    navRows: rows.size,
    navLinkCount: navLinks.length,
    brand: rect(brand),
    actions: rect(actions),
    hero: rect(hero),
    heroName: rect(heroName),
    profileCard: rect(card),
    container: rect(container),
    dock: rect(dock),
    canvas: rect(document.querySelector(".hero-visual canvas")),
    overflowing,
    sections: [...document.querySelectorAll("#main-content > section")].map((s) => s.id)
  };
})()`;

const report = { url, prefix, runs: [] };

for (const viewport of VIEWPORTS) {
  await send(
    "Emulation.setDeviceMetricsOverride",
    {
      width: viewport.width,
      height: viewport.height,
      deviceScaleFactor: 1,
      mobile: viewport.width < 768
    },
    sessionId
  );

  await send("Page.navigate", { url }, sessionId);
  await sleep(1200);

  // Sections render from JSON after boot; wait until the last one has content.
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const { result } = await send(
      "Runtime.evaluate",
      {
        expression:
          "document.querySelectorAll('#main-content > section').length === 11 && [...document.querySelectorAll('#main-content > section')].every((s) => s.childElementCount > 0)",
        returnByValue: true
      },
      sessionId
    );
    if (result.value === true) break;
    await sleep(250);
  }

  await sleep(600);

  const { result } = await send(
    "Runtime.evaluate",
    { expression: MEASURE_SCRIPT, returnByValue: true },
    sessionId
  );

  const metrics = result.value;
  report.runs.push({ viewport: viewport.name, ...metrics });

  const viewportShot = await send(
    "Page.captureScreenshot",
    { format: "png", captureBeyondViewport: false },
    sessionId
  );
  writeFileSync(
    path.join(outDir, `${prefix}-${viewport.name}.png`),
    Buffer.from(viewportShot.data, "base64")
  );

  const { cssContentSize } = await send("Page.getLayoutMetrics", {}, sessionId);
  const fullShot = await send(
    "Page.captureScreenshot",
    {
      format: "png",
      captureBeyondViewport: true,
      clip: {
        x: 0,
        y: 0,
        width: Math.min(cssContentSize.width, viewport.width),
        height: Math.min(cssContentSize.height, 30000),
        scale: 1
      }
    },
    sessionId
  );
  writeFileSync(
    path.join(outDir, `${prefix}-${viewport.name}-full.png`),
    Buffer.from(fullShot.data, "base64")
  );
}

report.consoleErrors = consoleErrors;
writeFileSync(
  path.join(outDir, `${prefix}-metrics.json`),
  `${JSON.stringify(report, null, 2)}\n`
);

console.log(JSON.stringify(report, null, 2));

socket.close();
chrome.kill();
await sleep(300);
rmSync(profileDir, { recursive: true, force: true });
process.exit(0);
