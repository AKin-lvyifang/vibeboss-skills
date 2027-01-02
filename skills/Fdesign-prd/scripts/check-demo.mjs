// 把一份产品设计方案 Demo 从头走一遍：每个标签、子标签、时间点，浅色、深色、手机宽度各看一次。
// 用法：node check-demo.mjs <index.html> [截图目录]
// 只用 Node 22 以上自带的能力和本机的 Chrome，不装任何东西。
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [file, out] = process.argv.slice(2);
if (!file || !existsSync(file)) {
  console.error("用法：node check-demo.mjs <index.html> [截图目录]");
  process.exit(2);
}
const chrome = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));
if (!chrome) {
  console.error("没有找到 Chrome。设置 CHROME_PATH，或改用能打开页面的浏览器手动走一遍。");
  process.exit(2);
}
if (typeof WebSocket === "undefined") {
  console.error("需要 Node 22 以上。");
  process.exit(2);
}
if (out) mkdirSync(out, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), "demo-check-"));
const proc = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--use-mock-keychain", "--password-store=basic", "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const stop = async (code) => {
  const gone = new Promise((r) => proc.once("exit", r));
  proc.kill();
  await Promise.race([gone, wait(3000)]);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  process.exit(code);
};

let port;
for (let i = 0; i < 75 && !port; i++) {
  await wait(200);
  try {
    port = readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0];
  } catch {}
}
if (!port) {
  console.error("Chrome 15 秒内没有启动。");
  await stop(2);
}
const list = new URL("http://127.0.0.1/json/list");
list.port = port;
const page = (await (await fetch(list)).json()).find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((ok, bad) => ((ws.onopen = ok), (ws.onerror = bad)));
let id = 0;
const waiting = new Map();
const errors = [];
let where = "打开页面";
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) {
    waiting.get(m.id)?.(m);
    waiting.delete(m.id);
  } else if (m.method === "Runtime.exceptionThrown") {
    const d = m.params.exceptionDetails;
    errors.push(`${where}：${(d.exception?.description || d.text).split("\n")[0]}（第 ${d.lineNumber + 1} 行）`);
  }
};
const send = (method, params = {}) => new Promise((r) => (waiting.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));
const run = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
await send("Runtime.enable");
await send("Page.enable");

// 当前可见区域里：横向被裁的、空图标
const look = `(()=>{const w=innerWidth,bad=new Set(),box=e=>{for(let p=e.parentElement;p;p=p.parentElement){const o=getComputedStyle(p).overflowX;if(o==="auto"||o==="scroll")return true;if(o==="hidden"&&p!==document.body&&p.getBoundingClientRect().right<=w+1)return true}return false};
document.querySelectorAll("body *").forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>w+1&&!e.closest("svg svg,.demo-bar")&&!box(e))bad.add((e.className&&e.className.baseVal===undefined?"."+String(e.className).trim().split(/\\s+/).join("."):e.tagName.toLowerCase())+" 超出 "+Math.round(r.right-w)+"px")});
const ic=[...new Set([...document.querySelectorAll("i[data-lucide]")].filter(e=>e.getClientRects().length).map(e=>e.dataset.lucide))],mt=[...new Set([...document.querySelectorAll("svg[data-lucide]")].filter(e=>!e.childElementCount).map(e=>e.dataset.lucide))];
return{over:[...bad].slice(0,4),icon:[...ic,...mt],used:!!document.querySelector("[data-lucide]"),lib:!!window.lucide}})()`;
const names = (attr) => run(`[...new Set([...document.querySelectorAll("[data-${attr}]")].filter(e=>e.getClientRects().length).map(e=>e.dataset.${attr}))]`);
const click = (attr, v) => run(`document.querySelector(${JSON.stringify(`[data-${attr}="${v}"]`)})?.click()`);
const over = [];
const icons = new Set();
let lib = true;
let lucide = false;
let views = 0;
const check = async (label, shot) => {
  await wait(140);
  const r = await run(look);
  views++;
  if (!r) return;
  lucide ||= r.used;
  lib &&= r.lib || !r.used;
  r.icon.forEach((x) => icons.add(x));
  if (r.over.length) over.push(`${label}：${r.over.join("，")}`);
  if (out && shot) {
    const h = await run(`(()=>{const d=[...document.querySelectorAll("#doc,#run")].find(e=>!e.hidden&&e.getClientRects().length);return d?Math.min(d.scrollHeight+d.getBoundingClientRect().top+8,12000):innerHeight})()`);
    await send("Emulation.setDeviceMetricsOverride", { width: size[0], height: Math.round(h), deviceScaleFactor: 1, mobile: false });
    await wait(80);
    const s = await send("Page.captureScreenshot", { format: "jpeg", quality: 72 });
    if (s.result) writeFileSync(join(out, `${shot}.jpg`), Buffer.from(s.result.data, "base64"));
    await send("Emulation.setDeviceMetricsOverride", { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: false });
  }
};
let size;
let tabs = [];
for (const [name, w, h, scheme] of [["浅色", 1440, 900, "light"], ["深色", 1440, 900, "dark"], ["手机", 390, 844, "light"]]) {
  size = [w, h];
  where = `${name} 打开`;
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: pathToFileURL(resolve(file)).href });
  for (let i = 0; i < 40; i++) {
    await wait(150);
    if (await run(`document.readyState==="complete"&&document.querySelectorAll("[data-tab]").length>0`)) break;
  }
  await click("scheme", scheme);
  tabs = (await names("tab")) || [];
  if (!tabs.length) {
    console.log("没有找到标签。标签按钮要带 data-tab，第一个是「试用」。");
    await stop(1);
  }
  // 有的时间点走到那一步才出现，每点一次都重新找还没看过的
  const seen = new Set();
  const next = async () => ((await names("jump")) || []).find((x) => !seen.has(x));
  for (let j = await next(); j !== undefined; j = await next()) {
    seen.add(j);
    where = `${name} 试用 ${j}`;
    await click("jump", j);
    await check(where, seen.size === 1 ? `${name}-1-试用` : "");
  }
  for (const [i, t] of tabs.entries()) {
    where = `${name} ${t}`;
    await click("tab", t);
    const subs = (await names("sub")) || [];
    if (!subs.length) await check(where, i || !seen.size ? `${name}-${i + 1}-${t}` : "");
    for (const s of subs) {
      where = `${name} ${t}/${s}`;
      await click("sub", s);
      await check(where, `${name}-${i + 1}-${t}-${s}`);
    }
  }
}
console.log(`标签 ${tabs.length} 个，看了 ${views} 屏（浅色、深色、390 宽）`);
console.log(`脚本报错 ${errors.length} 条${errors.length ? "\n  " + [...new Set(errors)].join("\n  ") : ""}`);
console.log(`超出屏幕 ${over.length} 处${over.length ? "\n  " + over.join("\n  ") : ""}`);
const blank = lucide ? icons.size : "看截图";
console.log(!lucide ? "页面没用 Lucide，脚本查不了空图标，请看截图" : lib ? `空图标 ${icons.size} 个${icons.size ? "：" + [...icons].join("、") : ""}` : "图标库没有加载：先确认网络，再看图标");
if (out) console.log(`截图在 ${resolve(out)}，逐张看过再交`);
console.log(`\n回报最后一行，填完空原样贴：\n自查：标签 ${tabs.length} 个；试用里的东西 _ 项，拆出去 _ 项；核心组件状态 _ 种，画了 _ 种；能调的参数 _ 项；运转图情况 _ 种；脚本报错 ${errors.length}、超出屏幕 ${over.length}、空图标 ${blank}；没点过的：_`);
await stop(errors.length || over.length || icons.size || !lib ? 1 : 0);
