import { seedIsAllowed } from "../src/lib/seed-guard";
import { seedYasStarterDataIfEmpty } from "../src/server/yas-seed";

export async function seed() {
  if (!seedIsAllowed({
    nodeEnv: process.env.NODE_ENV,
    databaseUrl: process.env.DATABASE_URL,
  })) {
    throw new Error("Refusing to seed. Demo data is a local development command only.");
  }
  const result = await seedYasStarterDataIfEmpty();
  console.log(JSON.stringify(result));
  return result;
}

const entry = process.argv[1] ?? "";
if (entry.includes("seed.ts")) {
  seed().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
