export function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function isHttpsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function isSiteImagePath(value: string) {
  return /^\/images\/[A-Za-z0-9][A-Za-z0-9._/-]*\.(?:webp|png|jpe?g|gif|avif)$/i.test(value) && !value.includes("..");
}

export function safePortraitSrc(value: string | null | undefined) {
  return value && isSiteImagePath(value) ? value : null;
}

export function clientAddress(forwardedFor: string | null) {
  const parts = (forwardedFor ?? "").split(",").map((part) => part.trim()).filter(Boolean);
  return parts.at(-1) || "0.0.0.0";
}

export function publicAppOrigin(env: Record<string, string | undefined> = process.env) {
  const configured = env.NEXT_PUBLIC_APP_URL || env.APP_URL || env.BETTER_AUTH_URL;
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.protocol === "https:" || (env.NODE_ENV !== "production" && url.protocol === "http:")) return url.origin;
    } catch {
      /* ignore */
    }
  }
  if (env.NODE_ENV === "production") return "https://yas-influencer.apps.grok.bot";
  return "http://127.0.0.1:3000";
}
