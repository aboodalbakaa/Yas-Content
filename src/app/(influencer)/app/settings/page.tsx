import Link from "next/link";
import { SettingsActions } from "@/components/influencer-actions";
import { Card } from "@/components/ui";

export default function SettingsPage() {
  return (
    <div className="space-y-4">
      <h1 className="h-app">Settings</h1>
      <Card><SettingsActions /></Card>
      <Link className="inline-flex min-h-11 items-center text-sm text-accent" href="/app/notifications">Notifications</Link>
      <Link className="inline-flex min-h-11 items-center text-sm text-accent" href="/privacy">Privacy policy</Link>
    </div>
  );
}
