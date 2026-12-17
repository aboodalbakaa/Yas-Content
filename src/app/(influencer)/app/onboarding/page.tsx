import { OnboardingForm } from "@/components/influencer-actions";

export default function OnboardingPage() {
  return (
    <div className="space-y-4">
      <h1 className="h-app">Build your profile</h1>
      <p className="text-sm text-muted">YAS uses this to match campaigns and issue your code prefix.</p>
      <OnboardingForm />
    </div>
  );
}
