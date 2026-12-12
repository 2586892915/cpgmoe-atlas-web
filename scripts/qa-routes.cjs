const path = require("node:path");
const puppeteer = require("puppeteer-core");

const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const BASE = process.env.BASE_URL || "http://localhost:3000";
const WIDTH = Number(process.env.WIDTH || 1440);
const HEIGHT = Number(process.env.HEIGHT || 900);
const SHOTS = process.env.SHOT_DIR || path.resolve(__dirname, "..", "screenshots", "nar");
const ROUTES = (process.env.ROUTES || "/").split(",");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const args = ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"];
  if (process.env.PROXY) args.push(`--proxy-server=${process.env.PROXY}`);
  const browser = await puppeteer.launch({
    executablePath: EDGE,
    headless: "new",
    protocolTimeout: 180000,
    args,
  });
  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT });
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const text = m.text();
    if (text.includes("404")) return;
    errors.push(`console: ${text}`);
  });

  for (const route of ROUTES) {
    const res = await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded", timeout: 45000 });
    await sleep(1800);
    const info = await page.evaluate(() => {
      const el = document.documentElement;
      return {
        overflow: Math.max(0, el.scrollWidth - el.clientWidth),
        h1: document.querySelector("h1")?.textContent?.trim().slice(0, 80) ?? null,
        bodyLen: document.body.innerText.length,
      };
    });
    const name = route.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";
    await page.screenshot({ path: `${SHOTS}/${WIDTH}-${name}.png`, fullPage: process.env.FULL === "1" });
    console.log(
      JSON.stringify({ route, width: WIDTH, status: res?.status(), overflow: info.overflow, h1: info.h1, len: info.bodyLen }),
    );
  }
  if (errors.length) console.log("ERRORS", JSON.stringify(errors.slice(0, 10)));
  await browser.close();
})();
