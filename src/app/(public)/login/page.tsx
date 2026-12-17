import { LoginForm } from "@/components/auth-forms";
import { Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const demo = process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_DEMO_MODE === "true";
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center bg-bg px-4 py-16">
      <p className="num text-xs text-faint">YAS Content</p>
      <h1 className="h-app mt-3">Sign in</h1>
      <p className="mt-2 text-sm text-muted">Creators open the campaign desk. YAS admins open operations.</p>
      <Card className="mt-6">
        <LoginForm demo={demo} />
        {demo ? <p className="mt-4 text-xs text-faint">Demo accounts are seeded. Passwords stay on the server.</p> : null}
      </Card>
    </main>
  );
}
