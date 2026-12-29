import { EditorialChapters } from "@/components/landing/chapters";
import { EditorialHero } from "@/components/landing/hero";
import { LandingLocale } from "@/components/landing/locale";
import { LandingFooter } from "@/components/landing/footer";
import { LandingNav } from "@/components/landing/nav";
import { SmoothScroll } from "@/components/landing/smooth-scroll";

export default function HomePage() {
  return (
    <LandingLocale>
      <div className="landing min-h-screen">
        <SmoothScroll />
        <LandingNav />
        <main>
          <EditorialHero />
          <EditorialChapters />
        </main>
        <LandingFooter />
      </div>
    </LandingLocale>
  );
}
