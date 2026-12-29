import { saveProfile } from "@/server/services/profiles";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";
import { profileSchema } from "@/server/schemas";

export const PUT = handle(async (req) => {
  const session = await requireApiRole("influencer");
  const body = await readJson(req, profileSchema);
  const profile = await saveProfile(session.user.id, body);
  return json({ profile });
});
