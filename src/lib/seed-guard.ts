export function assertSeedIdentity(existingId: string | undefined, seedId: string, email: string) {
  if (existingId && existingId !== seedId) {
    throw new Error(`Refusing to seed or promote ${email}: that email already belongs to another user`);
  }
}

export function seedIsAllowed(input: { nodeEnv?: string; allowDemoSeed?: string; databaseUrl?: string }) {
  if (input.allowDemoSeed === "true") return true;
  let host = "";
  try {
    host = new URL(input.databaseUrl ?? "").hostname;
  } catch {
    host = "";
  }
  const local = host === "localhost" || host === "127.0.0.1" || host === "::1";
  return local && input.nodeEnv !== "production";
}
