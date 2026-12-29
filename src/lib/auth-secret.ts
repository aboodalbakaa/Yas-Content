export function resolveAuthSecret(env: Record<string, string | undefined> = process.env) {
  const explicit = env.BETTER_AUTH_SECRET?.trim();
  if (explicit && explicit.length >= 32) return explicit;
  return null;
}
