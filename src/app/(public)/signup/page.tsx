import { SignupForm } from "@/components/auth-forms";
import { Card } from "@/components/ui";

export default function SignupPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center bg-bg px-4 py-16">
      <p className="num text-xs text-faint">YAS Content</p>
      <h1 className="h-app mt-3">Create an account</h1>
      <p className="mt-2 text-sm text-muted">Public sign-up always creates an influencer account.</p>
      <Card className="mt-6"><SignupForm /></Card>
    </main>
  );
}
