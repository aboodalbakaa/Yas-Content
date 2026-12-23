export function clickIpSalt(input: { salt?: string; nodeEnv?: string }) {
  const salt = input.salt?.trim();
  if (salt) return salt;
  if (input.nodeEnv === "production") {
    throw new Error("IP_HASH_SALT is required in production");
  }
  return "dev-salt";
}
