"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanding } from "./locale";

export function EditorialHero() {
  const { t } = useLanding();
  return (
    <section className="hero-stage relative min-h-[100svh] overflow-hidden">
      <Image
        src="/images/landing/hero-editorial.webp"
        alt="A model on a film set, with a cinema camera beside her"
        fill
        priority
        sizes="100vw"
        className="hero-photo hero-photo-wide object-cover"
      />
      <Image
        src="/images/landing/hero-editorial-portrait.webp"
        alt="A model on a film set, with a cinema camera beside her"
        fill
        priority
        sizes="100vw"
        className="hero-photo hero-photo-tall object-cover"
      />
      <div className="hero-scrim absolute inset-0" />
      <div className="hero-frame relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-4 pb-16 pt-24 md:px-6 lg:items-end lg:justify-center lg:pb-24">
        <div className="hero-copy w-full max-w-xl">
          <p className="eyebrow">
            <span className="eyebrow-rule" aria-hidden />
            {t.eyebrow}
          </p>
          <h1 className="hero-title mt-4 font-serif text-[44px] leading-[0.98] sm:text-[64px] lg:text-[76px]">
            <span className="hero-line"><span>{t.headlineA}</span></span>
            <span className="hero-line"><span>{t.headlineB}</span></span>
          </h1>
          <p className="hero-follow mt-5 max-w-md text-base leading-7 sm:text-lg">{t.sub}</p>
          <div className="hero-follow mt-8 flex flex-wrap items-center gap-5">
            <Link href="/signup" className="hero-primary">{t.joinCreator}</Link>
            <Link href="/login" className="hero-signin">{t.signInArrow}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
