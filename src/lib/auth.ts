import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { resolveAuthSecret } from "@/lib/auth-secret";
import { isReservedAdminEmail } from "@/server/admin-bootstrap";
import { creatorHasFinancialHistory, deleteOwnAccount, detachCreatorRecords } from "@/server/services/profiles";

const LIVE_ORIGIN = "https://yas-influencer.apps.grok.bot";

function optionalOrigin(value?: string) {
  if (!value?.trim()) return undefined;
  try {
    return new URL(value).origin;
  } catch {
    return undefined;
  }
}

function createAuth() {
  const secret = resolveAuthSecret();
  if (!secret) throw new Error("BETTER_AUTH_SECRET is not configured");
  process.env.BETTER_AUTH_SECRET = secret;
  const configured = [optionalOrigin(process.env.BETTER_AUTH_URL), optionalOrigin(process.env.NEXT_PUBLIC_APP_URL)].filter(
    (origin): origin is string => Boolean(origin),
  );
  return betterAuth({
    appName: "YAS Influencer",
    ...(optionalOrigin(process.env.BETTER_AUTH_URL) ? { baseURL: optionalOrigin(process.env.BETTER_AUTH_URL) } : {}),
    secret,
    database: drizzleAdapter(db, { provider: "pg", usePlural: true, schema }),
    emailAndPassword: { enabled: true, minPasswordLength: 10, autoSignIn: true },
    user: {
      additionalFields: {
        role: { type: "string", required: false, defaultValue: "influencer", input: false },
      },
      deleteUser: { enabled: false },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: true, maxAge: 300 },
    },
    trustedOrigins() {
      const origins = new Set<string>([LIVE_ORIGIN, ...configured, "http://127.0.0.1:3000", "http://localhost:3000"]);
      return [...origins];
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            if (isReservedAdminEmail(String(user.email ?? ""))) {
              throw new Error("This email cannot be used to create an account");
            }
            return { data: { ...user, role: "influencer" } };
          },
        },
        delete: {
          before: async (user) => {
            if (await creatorHasFinancialHistory(user.id)) {
              await deleteOwnAccount(user.id);
              return false;
            }
            await detachCreatorRecords(user.id);
          },
        },
      },
    },
    plugins: [nextCookies()],
  });
}

type AuthInstance = ReturnType<typeof createAuth>;

let instance: AuthInstance | undefined;

export function getAuth(): AuthInstance {
  if (!instance) instance = createAuth();
  return instance;
}

export const auth: AuthInstance = new Proxy(function authProxy() {} as unknown as AuthInstance, {
  get(_target, prop) {
    const real = getAuth();
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
  apply(_target, _thisArg, args) {
    const real = getAuth() as unknown as (...params: unknown[]) => unknown;
    return Reflect.apply(real, real, args);
  },
  has(_target, prop) {
    return prop in getAuth();
  },
});

export type Session = AuthInstance["$Infer"]["Session"];
