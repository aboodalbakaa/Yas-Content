import { randomUUID } from "crypto";
import { hashPassword } from "better-auth/crypto";
import { z } from "zod";
import { db } from "@/db";
import { accounts, users } from "@/db/schema";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";

const bodySchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(10),
});

export const POST = handle(async (req) => {
  const session = await requireApiRole("admin");
  const body = await readJson(req, bodySchema);
  const id = randomUUID();
  const email = body.email.toLowerCase();
  await db.insert(users).values({
    id,
    name: body.name,
    email,
    emailVerified: true,
    role: "admin",
  });
  await db.insert(accounts).values({
    id: randomUUID(),
    accountId: id,
    providerId: "credential",
    userId: id,
    password: await hashPassword(body.password),
  });
  return json({ user: { id, email, name: body.name, role: "admin", createdBy: session.user.id } }, 201);
});
