import { spawn } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const root = process.cwd();
const landingDir = path.join(root, "src/components/landing");
const banned = ["<canvas", "gradient-blinds", "GradientBlinds", "shimmer", "GlowCard"];

for (const file of readdirSync(landingDir)) {
  const text = readFileSync(path.join(landingDir, file), "utf8");
  for (const token of banned) {
    if (text.includes(token)) {
      console.error(`landing gate: ${file} still contains ${token}`);
      process.exit(1);
    }
  }
}

const images = [
  "hero-editorial.webp",
  "hero-editorial-portrait.webp",
  "creator-card-1.webp",
  "creator-card-2.webp",
  "brand-campaign.webp",
];
for (const image of images) {
  readFileSync(path.join(root, "public/images/landing", image));
}

const chrome = [
  process.env.CHROME_PATH,
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].find((candidate) => candidate && existsSync(candidate));

if (!chrome) {
  console.log("landing gate: static checks ok; no browser on this machine");
  process.exit(0);
}

const port = 3100 + Math.floor(Math.random() * 200);
const child = spawn("npx", ["next", "start", "-p", String(port)], { stdio: "ignore" });
const started = Date.now();
while (Date.now() - started < 20000) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/`);
    if (res.ok) break;
  } catch {
    await new Promise((r) => setTimeout(r, 250));
  }
}

const browser = await chromium.launch({
  executablePath: chrome,
  args: ["--no-sandbox", "--disable-gpu"],
});

try {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    const page = await browser.newPage({ viewport });
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      const step = Math.max(400, window.innerHeight);
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForFunction(() => [...document.images].every((img) => img.complete));
    const report = await page.evaluate(() => {
      const broken = [...document.images].filter((img) => img.naturalWidth === 0).map((img) => img.src);
      return {
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        broken,
        canvas: document.querySelectorAll("canvas").length,
      };
    });
    if (report.overflow || report.broken.length || report.canvas || errors.length) {
      console.error("landing gate failed", viewport, report, errors);
      process.exit(1);
    }
    await page.close();
  }
  console.log("landing gate: ok");
} finally {
  await browser.close();
  child.kill("SIGTERM");
}
