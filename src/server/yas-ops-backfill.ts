import "server-only";
import { randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { influencerProfiles } from "@/db/schema/influencers";
import { hubFromCity, kindForSlug, normalizeLanguages } from "@/lib/yas-ops";

export async function applyYasOperatingDefaults() {
  const rows = await db.select({
    id: campaigns.id,
    slug: campaigns.slug,
    kind: campaigns.kind,
    recapToken: campaigns.recapToken,
    eventStartsAt: campaigns.eventStartsAt,
  }).from(campaigns);
  const reitmansAt = Date.parse("2027-01-18T18:00:00Z");
  for (const row of rows) {
    const kind = kindForSlug(row.slug);
    const token = row.recapToken || randomBytes(24).toString("hex");
    const refreshDate = row.slug === "reitmans-holiday-layers" && row.eventStartsAt?.getTime() !== reitmansAt;
    if ((kind && kind !== row.kind) || !row.recapToken || refreshDate) {
      await db.update(campaigns).set({
        kind: kind ?? row.kind,
        recapToken: token,
        ...(row.slug === "reitmans-holiday-layers" ? { eventCity: "Toronto / GTA", eventStartsAt: new Date("2027-01-18T18:00:00Z") } : {}),
        ...(row.slug === "naan-kabob-ramadan-iftar" ? { eventCity: "Montreal" } : {}),
        ...(row.slug === "sahajan-radiance-ritual" ? { shippingNote: "Ship the ritual kit to the creator after they join." } : {}),
        ...(row.slug === "fuze-iced-tea-flavour-tour" ? { shippingNote: "Send the flavour pack to the creator hub address." } : {}),
        updatedAt: new Date(),
      }).where(eq(campaigns.id, row.id));
    }
  }

  const people = await db.select({
    id: influencerProfiles.id,
    city: influencerProfiles.city,
    hub: influencerProfiles.hub,
    languages: influencerProfiles.languages,
  }).from(influencerProfiles);
  for (const person of people) {
    const languages = normalizeLanguages(person.languages);
    const hub = person.hub === "Other" ? hubFromCity(person.city) : person.hub;
    const languageChanged = languages.length > 0 && languages.join("|") !== person.languages.join("|");
    if (languageChanged || hub !== person.hub) {
      await db.update(influencerProfiles).set({
        hub,
        languages: languages.length ? languages : person.languages,
        updatedAt: new Date(),
      }).where(eq(influencerProfiles.id, person.id));
    }
  }
}
