import { chromium, type Page } from "playwright";
import { mkdir } from "fs/promises";

const base = "http://127.0.0.1:3000";
const out = "/opt/cursor/artifacts";

async function shot(page: Page, path: string, file: string) {
  await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${out}/${file}`, fullPage: true });
}

async function main() {
  await mkdir(out, { recursive: true });
  const browser = await chromium.launch();

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await shot(desktop, "/", "landing-desktop.png");
  await desktop.goto(`${base}/login`);
  await desktop.getByTestId("demo-login-admin").click();
  await desktop.waitForURL("**/admin**");
  await shot(desktop, "/admin", "admin-desktop.png");

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await shot(phone, "/", "landing-mobile.png");
  await phone.goto(`${base}/login`);
  await phone.getByTestId("demo-login-influencer").click();
  await phone.waitForURL("**/app**");
  await shot(phone, "/influencer", "influencer-mobile.png");
  await shot(phone, "/influencer/studio", "studio-mobile.png");
  await phone.getByTestId("studio-generate").click();
  await phone.getByTestId("template-mode-badge").waitFor({ timeout: 20000 });
  await phone.screenshot({ path: `${out}/studio-mobile.png`, fullPage: true });

  const wide = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await wide.goto(`${base}/login`);
  await wide.getByTestId("demo-login-influencer").click();
  await wide.waitForURL("**/app**");
  await shot(wide, "/influencer", "influencer-desktop.png");
  await shot(wide, "/influencer/studio", "studio-desktop.png");
  await wide.getByTestId("studio-generate").click();
  await wide.getByTestId("template-mode-badge").waitFor({ timeout: 20000 });
  await wide.screenshot({ path: `${out}/studio-desktop.png`, fullPage: true });

  const adminPhone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await adminPhone.goto(`${base}/login`);
  await adminPhone.getByTestId("demo-login-admin").click();
  await adminPhone.waitForURL("**/admin**");
  await shot(adminPhone, "/admin", "admin-mobile.png");

  await browser.close();
  console.log("screenshots written");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
