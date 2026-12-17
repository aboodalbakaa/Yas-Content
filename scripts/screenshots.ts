import { chromium } from "playwright";
import { mkdir } from "fs/promises";

const base = "http://127.0.0.1:3000";
const out = "/opt/cursor/artifacts";

async function main() {
  await mkdir(out, { recursive: true });
  const browser = await chromium.launch();
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await phone.goto(`${base}/login`);
  await phone.getByTestId("demo-login-influencer").click();
  await phone.waitForURL("**/app**");
  await phone.waitForTimeout(400);
  await phone.screenshot({ path: `${out}/influencer-dashboard.png`, fullPage: true });

  await phone.goto(`${base}/app/studio`);
  await phone.getByTestId("studio-generate").click();
  await phone.getByTestId("template-mode-badge").waitFor();
  await phone.screenshot({ path: `${out}/ai-content-studio.png`, fullPage: true });

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await desktop.goto(`${base}/login`);
  await desktop.getByTestId("demo-login-admin").click();
  await desktop.waitForURL("**/admin**");
  await desktop.waitForTimeout(400);
  await desktop.screenshot({ path: `${out}/admin-brand-proof.png`, fullPage: true });
  await desktop.goto(`${base}/admin/payouts`);
  await desktop.waitForTimeout(300);
  await desktop.screenshot({ path: `${out}/admin-payouts.png`, fullPage: true });
  await browser.close();
  console.log("screenshots written");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
