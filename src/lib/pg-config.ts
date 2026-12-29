export function poolConfig(connectionString?: string, env: Record<string, string | undefined> = process.env) {
  const raw = connectionString?.trim();
  if (!raw) return {};
  try {
    const url = new URL(raw);
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "::1";
    const mode = url.searchParams.get("sslmode");
    if (local && (!mode || mode === "disable")) return { connectionString: raw };
    url.searchParams.delete("sslmode");
    const allowUnverified = env.DATABASE_SSL_REJECT_UNAUTHORIZED === "false" || mode === "no-verify";
    return {
      connectionString: url.toString(),
      ssl: { rejectUnauthorized: !allowUnverified },
    };
  } catch {
    return { connectionString: raw };
  }
}
