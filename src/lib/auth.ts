import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";

function createAuth() {
  return betterAuth({
    appName: "YAS Influencer",
    ...(process.env.BETTER_AUTH_URL ? { baseURL: process.env.BETTER_AUTH_URL } : {}),
    secret: process.env.BETTER_AUTH_SECRET,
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
    trustedOrigins: process.env.NEXT_PUBLIC_APP_URL ? [process.env.NEXT_PUBLIC_APP_URL] : [],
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
