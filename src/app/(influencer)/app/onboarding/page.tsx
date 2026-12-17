import { OnboardingForm } from "@/components/influencer-actions";

export default function OnboardingPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Build your profile</h1>
      <p className="text-sm text-white/60">YAS uses this to match campaigns and issue your code prefix.</p>
      <OnboardingForm />
    </div>
  );
}
