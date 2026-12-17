import { SignupForm } from "@/components/auth-forms";
import { Card } from "@/components/ui";

export default function SignupPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <h1 className="text-3xl font-semibold">Join YAS</h1>
      <p className="mt-2 text-sm text-white/60">Public sign-up always creates an influencer account.</p>
      <Card className="mt-6"><SignupForm /></Card>
    </main>
  );
}
