/**
 * Makes the README "How to use" images from the demo on the empty page.
 * Each image shows one step on the desktop frame and the phone frame.
 *
 *   npm run build && npm run start          (in one terminal)
 *   npm run screenshots                     (in another)
 *
 * Options: --url=http://localhost:3000  --out=docs/showcase  --format=webp|png|jpeg
 * WebP is the default: about half the size of PNG, and GitHub shows it in the README.
 * Needs Google Chrome. Set CHROME=/path/to/chrome if it is not in the usual place.
 * The date is fixed (?date=2026-12-08), so each run gives the same pictures.
 */

import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const arg = (name, fallback) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=") ?? fallback;
const URL_BASE = arg("url", "http://localhost:3000");
const OUT = arg("out", "docs/showcase");
const FORMAT = arg("format", "webp");
const CHROME =
  process.env.CHROME ??
  (process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : "google-chrome");
const PORT = 9400 + Math.floor(Math.random() * 400);
const DATE = "2026-12-08";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), "dc-shots-"));
const chrome = spawn(CHROME, [
  "--headless=new", "--hide-scrollbars", `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore" });

let ws;
try {
  let page;
  for (let i = 0; i < 40 && !page; i++) {
    await sleep(250);
    try {
      page = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === "page");
    } catch { /* Chrome is still starting */ }
  }
  if (!page) throw new Error(`Chrome did not start. Is it at ${CHROME}?`);

  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.text);
  });
  const send = (method, params = {}) =>
    new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluate = async (expression) =>
    (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.result?.value;

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 1400, deviceScaleFactor: 2, mobile: false });
  mkdirSync(OUT, { recursive: true });

  for (const n of [1, 2, 3]) {
    await send("Page.navigate", { url: `${URL_BASE}/?demo=${n}&date=${DATE}` });
    await sleep(2000);
    // The frames and the step text, without the heading and the controls.
    const box = await evaluate(`(() => {
      const s = document.getElementById("demo-h")?.closest("section");
      if (!s) return null;
      const frames = s.querySelector(".demo-phone").parentElement.getBoundingClientRect();
      const text = s.querySelector("#demo-caption").getBoundingClientRect();
      const x = Math.min(frames.left, text.left) - 24;
      return { x, y: frames.top - 12 + window.scrollY,
        width: Math.max(frames.right, text.right) + 24 - x,
        height: text.bottom - frames.top + 12 + 6 };
    })()`);
    if (!box) throw new Error(`No demo on ${URL_BASE}/?demo=${n}. Is the app running?`);
    const shot = await send("Page.captureScreenshot", {
      format: FORMAT,
      ...(FORMAT === "png" ? {} : { quality: 90 }),
      captureBeyondViewport: true,
      clip: { ...box, scale: 1 },
    });
    const file = join(OUT, `step-${n}.${FORMAT === "jpeg" ? "jpg" : FORMAT}`);
    writeFileSync(file, Buffer.from(shot.result.data, "base64"));
    console.log(`saved ${file}`);
  }
  if (errors.length) throw new Error(`Errors on the page: ${errors.join("; ")}`);
} finally {
  ws?.close();
  chrome.kill();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
}
