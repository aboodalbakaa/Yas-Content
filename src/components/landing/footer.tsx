"use client";

import Link from "next/link";
import { useLanding } from "./locale";

export function LandingFooter() {
  const { t } = useLanding();
  return (
    <footer className="border-t border-[var(--landing-line)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 text-sm text-[var(--landing-muted)] md:px-6">
        <span>YAS Marketing</span>
        <Link href="/privacy">{t.privacy}</Link>
      </div>
    </footer>
  );
}
