import Link from "next/link";
import { ThemeToggle } from "@/components/theme";
import { Wordmark } from "@/components/ui";
import { ShimmerLink } from "./shimmer-button";

export function LandingNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/75 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:px-6">
        <Wordmark />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login" className="inline-flex h-8 items-center rounded-[6px] px-2.5 text-sm font-medium text-ink">
            Sign in
          </Link>
          <ShimmerLink href="/signup" className="h-8 px-3 text-[13px]">
            Get started
          </ShimmerLink>
        </div>
      </div>
    </header>
  );
}
