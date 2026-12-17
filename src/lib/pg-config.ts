export function poolConfig(connectionString?: string) {
  const raw = connectionString?.trim();
  if (!raw) return {};
  try {
    const url = new URL(raw);
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "::1";
    const mode = url.searchParams.get("sslmode");
    if (local && (!mode || mode === "disable")) return { connectionString: raw };
    url.searchParams.delete("sslmode");
    return {
      connectionString: url.toString(),
      ssl: { rejectUnauthorized: false as const },
    };
  } catch {
    return { connectionString: raw, ssl: { rejectUnauthorized: false as const } };
  }
}
