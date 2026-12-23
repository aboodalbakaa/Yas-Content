import { readFileSync } from "fs";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { brandPartners } from "../src/db/schema";
import { brandWebhookSecret, signWebhook } from "../src/lib/hmac";

async function main() {
  const slug = process.argv[2];
  const file = process.argv[3];
  if (!slug || !file) {
    console.error("Usage: tsx scripts/sign-webhook.ts <brand-slug> <payload.json>");
    process.exit(1);
  }
  const brand = await db.query.brandPartners.findFirst({ where: eq(brandPartners.slug, slug) });
  if (!brand) throw new Error("Unknown brand");
  const secret = brandWebhookSecret(process.env.WEBHOOK_SIGNING_SECRET || "", brand.id, brand.webhookSecretVersion);
  const body = readFileSync(file, "utf8");
  const timestamp = Math.floor(Date.now() / 1000).toString();
  console.log(`X-YAS-Brand: ${slug}`);
  console.log(`X-YAS-Timestamp: ${timestamp}`);
  console.log(`X-YAS-Signature: ${signWebhook(secret, timestamp, body)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
