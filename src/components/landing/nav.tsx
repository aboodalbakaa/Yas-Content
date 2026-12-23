"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/theme";
import { Wordmark } from "@/components/ui";
import { useLanding } from "./locale";

export function LandingNav() {
  const { lang, setLang, t } = useLanding();
  return (
    <header className="landing-header sticky top-0 z-30 border-b">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:px-6">
        <Wordmark />
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-1 text-[13px]" role="group" aria-label="Language">
            <button type="button" className={lang === "en" ? "lang-on" : "lang-off"} aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
            <span aria-hidden>/</span>
            <button type="button" className={lang === "fr" ? "lang-on" : "lang-off"} aria-pressed={lang === "fr"} onClick={() => setLang("fr")}>FR</button>
          </div>
          <ThemeToggle />
          <Link href="/login" className="hidden text-sm sm:inline">{t.signIn}</Link>
          <Link href="/signup" className="text-sm underline decoration-current/40 underline-offset-4">{t.join}</Link>
        </div>
      </div>
    </header>
  );
}
