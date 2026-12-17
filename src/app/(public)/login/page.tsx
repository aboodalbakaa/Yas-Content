import { eq } from "drizzle-orm";
import { LoginForm } from "@/components/auth-forms";
import { Card } from "@/components/ui";
import { db } from "@/db";
import { users } from "@/db/schema";

export const dynamic = "force-dynamic";

async function demoReady() {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") return true;
  try {
    const row = await db.select({ id: users.id }).from(users).where(eq(users.email, "admin@yas-demo.example")).limit(1);
    return row.length > 0;
  } catch {
    return false;
  }
}

export default async function LoginPage() {
  const demo = await demoReady();
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <p className="text-sm font-semibold tracking-[0.18em] text-[#8ec8ff]">YAS MARKETING</p>
      <h1 className="mt-3 text-3xl font-semibold">Sign in</h1>
      <p className="mt-2 text-sm text-white/60">Creators land in the campaign desk. YAS admins land in ops.</p>
      <Card className="mt-6">
        <LoginForm demo={demo} />
        {demo ? <p className="mt-4 text-xs text-white/45">Demo access uses the seeded YAS Admin and Influencer accounts. Passwords stay on the server.</p> : null}
      </Card>
    </main>
  );
}
