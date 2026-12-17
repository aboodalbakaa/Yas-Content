export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-semibold">Privacy</h1>
      <div className="mt-6 space-y-4 text-sm leading-6 text-white/75">
        <p>YAS Marketing runs this influencer desk. We store your account, profile, campaign activity, content submissions, and payout ledger entries so we can attribute sales and pay commissions.</p>
        <p>Click tracking stores a salted hash of the IP address, not the raw address. We do not store bank details. Payout contact email is optional.</p>
        <p>You can delete your account in Settings. If a payout history exists, we anonymise the profile and keep the financial rows required for the ledger.</p>
        <p>Questions: privacy@yas-marketing.example</p>
      </div>
    </main>
  );
}
