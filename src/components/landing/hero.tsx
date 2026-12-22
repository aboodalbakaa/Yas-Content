import Image from "next/image";
import Link from "next/link";

export function EditorialHero() {
  return (
    <section className="hero-stage relative min-h-[100svh] overflow-hidden">
      <Image
        src="/images/landing/hero-editorial.webp"
        alt="A model on a film set, with a cinema camera beside her"
        fill
        priority
        sizes="100vw"
        className="hero-photo object-cover"
      />
      <div className="hero-scrim absolute inset-0" />
      <div className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-4 pb-12 pt-24 md:px-6 lg:items-end lg:justify-center lg:pb-24">
        <div className="hero-copy w-full max-w-xl lg:text-left">
          <p className="eyebrow">
            <span className="eyebrow-rule" aria-hidden />
            YAS Content
          </p>
          <h1 className="hero-title mt-4 font-serif text-[44px] leading-[0.98] text-[#F4F1EA] sm:text-[64px] lg:text-[76px]">
            <span className="hero-line"><span>Every creator post,</span></span>
            <span className="hero-line"><span>tracked to the sale.</span></span>
          </h1>
          <p className="hero-follow mt-5 max-w-md text-base leading-7 text-[#F4F1EA] sm:text-lg">
            YAS Content links each creator&apos;s code and /r/ link to real sales, so brands, YAS and creators see exactly what a campaign earned.
          </p>
          <div className="hero-follow mt-8 flex flex-wrap items-center gap-5">
            <Link href="/signup" className="hero-primary">Join as a creator</Link>
            <Link href="/login" className="hero-signin">Sign in →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
