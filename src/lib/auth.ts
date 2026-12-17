import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { resolveAuthSecret } from "@/lib/auth-secret";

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
      deleteUser: { enabled: true },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: true, maxAge: 300 },
    },
    trustedOrigins(request) {
      const origins = new Set<string>([LIVE_ORIGIN, ...configured]);
      const header = request?.headers.get("origin") ?? request?.headers.get("referer");
      if (header) {
        try {
          const url = new URL(header);
          const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
          if (url.protocol === "https:" || local) origins.add(url.origin);
        } catch {
          /* ignore a malformed origin */
        }
      }
      return [...origins];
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
