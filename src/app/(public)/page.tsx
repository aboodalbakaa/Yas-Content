import Link from "next/link";
import FinalCtaBanner from "@/components/landing/final-cta";
import { PlatformBento } from "@/components/landing/bento";
import { CommissionFlow } from "@/components/landing/flow";
import { EditorialHero } from "@/components/landing/hero";
import { LandingNav } from "@/components/landing/nav";
import { EditorialStrip } from "@/components/landing/strip";
import { SmoothScroll } from "@/components/landing/smooth-scroll";

export default function HomePage() {
  return (
    <div className="landing min-h-screen">
      <SmoothScroll />
      <LandingNav />
      <main>
        <EditorialHero />
        <EditorialStrip />
        <PlatformBento />
        <CommissionFlow />
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
          <FinalCtaBanner
            eyebrow="YAS Marketing"
            heading="Put the next campaign on the desk."
            body="Join as a creator, or sign in if YAS already sent you a campaign."
            primaryLabel="Join as a creator"
            primaryHref="/signup"
            secondaryLabel="Sign in"
            secondaryHref="/login"
          />
        </div>
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 text-sm text-faint md:px-6">
          <span>YAS Marketing</span>
          <Link href="/privacy">Privacy</Link>
        </div>
      </footer>
    </div>
  );
}
