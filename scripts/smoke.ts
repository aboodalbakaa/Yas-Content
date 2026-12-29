const base = process.env.NEXT_PUBLIC_APP_URL || "http://127.0.0.1:3000";

function cookiesFrom(res: Response) {
  const raw = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  return raw.map((row) => row.split(";")[0]).join("; ");
}

async function login(role: "admin" | "influencer") {
  const res = await fetch(`${base}/api/demo/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ role }),
  });
  if (!res.ok) throw new Error(`login ${role} ${res.status} ${await res.text()}`);
  return cookiesFrom(res);
}

async function api(cookie: string, path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("cookie", cookie);
  const res = await fetch(`${base}${path}`, { ...init, headers, redirect: "manual" });
  const text = await res.text();
  let body: unknown = text;
  try { body = text ? JSON.parse(text) : null; } catch { /* keep text */ }
  return { status: res.status, body, headers: res.headers };
}

async function main() {
  const health = await fetch(`${base}/api/health`);
  console.log("health", health.status, await health.json());

  const anon = await fetch(`${base}/app`, { redirect: "manual" });
  console.log("anon /app", anon.status, anon.headers.get("location"));

  const admin = await login("admin");
  const influencer = await login("influencer");

  const forbidden = await api(influencer, "/api/brands", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Nope", defaultYasRateBps: 1000, masterDiscountCode: "NOPE" }),
  });
  console.log("influencer create brand", forbidden.status);

  const brand = await api(admin, "/api/brands", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: "Harbor Thread (Demo)",
      slug: `harbor-thread-${Date.now()}`,
      currency: "USD",
      defaultYasRateBps: 1500,
      masterDiscountCode: "HARBORVIP",
      website: "https://harbor.example",
    }),
  });
  console.log("create brand", brand.status);
  const brandId = (brand.body as { brand: { id: string } }).brand.id;

  const campaign = await api(admin, "/api/campaigns", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      brandPartnerId: brandId,
      title: "Harbor Linen Drop",
      slug: `harbor-linen-${Date.now()}`,
      productName: "Linen Spray",
      productUrl: "https://harbor.example/products/linen",
      brief: "A light linen spray for a made bed.",
      keyMessages: ["Show the mist", "Mention 15% off"],
      dos: ["Use #ad"],
      donts: ["No medical claims"],
      platforms: ["instagram"],
      influencerSplitBps: 4000,
      customerDiscountPct: 15,
      destinationUrlTemplate: "https://harbor.example/discount/{code}?redirect=/products/linen",
      status: "active",
    }),
  });
  console.log("create campaign", campaign.status);
  const campaignId = (campaign.body as { campaign: { id: string } }).campaign.id;

  const people = await api(admin, "/api/me");
  void people;
  const directory = await fetch(`${base}/admin/influencers`, { headers: { cookie: admin } });
  console.log("admin influencers page", directory.status);

  const profiles = await (await import("pg")).default.Pool;
  const pool = new profiles({ connectionString: process.env.DATABASE_URL });
  const ids = await pool.query("select id from influencer_profiles order by handle limit 2");
  const assigned = await api(admin, `/api/campaigns/${campaignId}/assign`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ influencerIds: ids.rows.map((row) => row.id) }),
  });
  console.log("assign", assigned.status, assigned.body);

  const mayaCampaign = await pool.query("select id from campaigns where slug = 'aurelia-gift-guide'");
  const join1 = await api(influencer, `/api/campaigns/${mayaCampaign.rows[0].id}/join`, { method: "POST" });
  const join2 = await api(influencer, `/api/campaigns/${mayaCampaign.rows[0].id}/join`, { method: "POST" });
  const code1 = (join1.body as { code?: string }).code;
  const code2 = (join2.body as { code?: string }).code;
  console.log("join", join1.status, code1, "again", join2.status, code1 === code2);

  const before = await pool.query("select click_count from influencer_codes where code = $1", [code1]);
  const click = await fetch(`${base}/r/${code1}`, { redirect: "manual" });
  const click2 = await fetch(`${base}/r/${code1}`, { redirect: "manual", headers: { "x-forwarded-for": "203.0.113.10" } });
  const after = await pool.query("select click_count from influencer_codes where code = $1", [code1]);
  console.log("redirect", click.status, click.headers.get("location"));
  console.log("clicks", before.rows[0].click_count, "->", after.rows[0].click_count, "second status", click2.status);

  const studio = await api(influencer, "/api/ai/generate-content", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ campaignId: mayaCampaign.rows[0].id, platform: "instagram", format: "short_video", tone: "authentic" }),
  });
  console.log("studio", studio.status, studio.headers.get("x-ai-source"), Array.isArray((studio.body as { hooks?: string[] }).hooks));

  const form = new FormData();
  const csv = await (await import("fs")).promises.readFile("e2e/fixtures/sales-sample.csv");
  form.set("file", new Blob([csv], { type: "text/csv" }), "sales-sample.csv");
  form.set("brandPartnerId", (await pool.query("select id from brand_partners where slug='lumora-skin'")).rows[0].id);
  form.set("dryRun", "true");
  const dry = await fetch(`${base}/api/sales/import`, { method: "POST", headers: { cookie: admin }, body: form });
  const dryBody = await dry.json();
  console.log("csv dry", dry.status, { created: dryBody.created, errors: dryBody.errors?.length, rows: dryBody.rows });
  const form2 = new FormData();
  form2.set("file", new Blob([csv], { type: "text/csv" }), "sales-sample.csv");
  form2.set("brandPartnerId", (await pool.query("select id from brand_partners where slug='lumora-skin'")).rows[0].id);
  form2.set("dryRun", "false");
  const committed = await fetch(`${base}/api/sales/import`, { method: "POST", headers: { cookie: admin }, body: form2 });
  const committedBody = await committed.json();
  console.log("csv commit", committed.status, { created: committedBody.created, duplicates: committedBody.duplicates, errors: committedBody.errors });
  const again = await fetch(`${base}/api/sales/import`, { method: "POST", headers: { cookie: admin }, body: form2 });
  const againBody = await again.json();
  console.log("csv replay", again.status, { created: againBody.created, duplicates: againBody.duplicates });

  const other = await pool.query("select id from influencer_profiles where handle <> 'maya.makes.demo' limit 1");
  const ledger = await api(influencer, `/api/ledger?influencerId=${other.rows[0].id}`);
  console.log("cross ledger", ledger.status);

  const lumoraId = (await pool.query("select id from brand_partners where slug='lumora-skin'")).rows[0].id;
  const dupSale = await api(admin, "/api/webhooks/sales", { method: "POST" });
  void dupSale;
  const saleBody = JSON.stringify({
    events: [
      { type: "sale", orderId: "TWICE-1", eventId: "TWICE-1-A", occurredAt: "2026-12-01T12:00:00Z", currency: "USD", netAmount: "10.00", discountCodes: ["MAYAMAKESD-GLOW15"] },
    ],
  });
  const { signWebhook, brandWebhookSecret } = await import("../src/lib/hmac");
  const secret = brandWebhookSecret(process.env.WEBHOOK_SIGNING_SECRET || "", lumoraId, 1);
  async function hook(body: string) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = signWebhook(secret, timestamp, body);
    const res = await fetch(`${base}/api/webhooks/sales`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-yas-brand": "lumora-skin",
        "x-yas-timestamp": timestamp,
        "x-yas-signature": signature,
      },
      body,
    });
    return { status: res.status, body: await res.json() };
  }
  const firstSale = await hook(saleBody);
  const secondSale = await hook(JSON.stringify({
    events: [
      { type: "sale", orderId: "TWICE-1", eventId: "TWICE-1-B", occurredAt: "2026-12-01T12:00:00Z", currency: "USD", netAmount: "10.00", discountCodes: ["MAYAMAKESD-GLOW15"] },
    ],
  }));
  const missingRefund = await hook(JSON.stringify({
    events: [
      { type: "refund", orderId: "TWICE-1", occurredAt: "2026-12-02T12:00:00Z", currency: "USD", netAmount: "1.00" },
    ],
  }));
  const partialA = await hook(JSON.stringify({
    events: [
      { type: "refund", orderId: "TWICE-1", eventId: "TWICE-RF-A", occurredAt: "2026-12-02T12:00:00Z", currency: "USD", netAmount: "1.00" },
    ],
  }));
  const partialB = await hook(JSON.stringify({
    events: [
      { type: "refund", orderId: "TWICE-1", eventId: "TWICE-RF-B", occurredAt: "2026-12-03T12:00:00Z", currency: "USD", netAmount: "1.00" },
    ],
  }));
  console.log("one sale", firstSale.body.results?.[0]?.status, "second sale", secondSale.body.results?.[0]?.status);
  console.log("missing refund", missingRefund.body.results?.[0]?.status, missingRefund.body.results?.[0]?.message);
  console.log("partials", partialA.body.results?.[0]?.status, partialB.body.results?.[0]?.status);

  const foreignCampaign = (await pool.query(`
    select c.id from campaigns c
    where not exists (
      select 1 from campaign_assignments a
      join influencer_profiles p on p.id = a.influencer_id
      where a.campaign_id = c.id and p.handle = 'maya.makes.demo' and a.status in ('joined', 'completed')
    )
    limit 1
  `)).rows[0].id;
  const kpi = await api(influencer, "/api/kpi/snapshots", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      campaignId: foreignCampaign,
      platform: "tiktok",
      capturedOn: "2026-12-01",
      views: 10,
    }),
  });
  console.log("foreign kpi", kpi.status);
  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
