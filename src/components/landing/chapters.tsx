"use client";

import Image from "next/image";
import Link from "next/link";
import { Reveal } from "./reveal";
import { useLanding } from "./locale";

export function EditorialChapters() {
  const { t } = useLanding();
  return (
    <>
      <section className="landing-chapter">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-20 md:grid-cols-[1.1fr_0.9fr] md:px-6">
          <Reveal>
            <p className="eyebrow"><span className="eyebrow-rule" aria-hidden />{t.deskEyebrow}</p>
            <h2 className="mt-4 max-w-lg font-serif text-[40px] leading-[0.98] sm:text-5xl">{t.deskTitle}</h2>
            <p className="mt-5 max-w-md text-base leading-7 text-[var(--landing-muted)]">{t.deskLead}</p>
          </Reveal>
          <Reveal delay={0.09} className="landing-photo">
            <Image src="/images/landing/creator-card-2.webp" alt={t.photoAlt} width={1328} height={1760} className="h-auto w-full object-cover" />
          </Reveal>
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-8 md:px-6">
          {t.records.map((record, index) => (
            <Reveal key={record.n} delay={index * 0.06}>
              <article className="landing-record">
                <p className="font-serif text-3xl leading-none">{record.n}</p>
                <div>
                  <h3 className="font-serif text-2xl leading-tight">{record.title}</h3>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--landing-muted)]">{record.body}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="landing-chapter landing-chapter-alt">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 md:grid-cols-2 md:px-6">
          <Reveal className="landing-photo">
            <Image src="/images/landing/brand-campaign.webp" alt={t.bottlesAlt} width={2336} height={1752} className="h-auto w-full object-cover" />
          </Reveal>
          <Reveal delay={0.09}>
            <p className="eyebrow"><span className="eyebrow-rule" aria-hidden />{t.flowEyebrow}</p>
            <h2 className="mt-4 font-serif text-[40px] leading-[0.98] sm:text-5xl">{t.flowTitle}</h2>
            <p className="mt-4 text-sm text-[var(--landing-muted)]">{t.flowNote}</p>
            <ol className="payout-flow mt-8">
              {t.flow.map((step) => (
                <li key={step.n}>
                  <p className="font-serif text-3xl leading-none">{step.n}</p>
                  <h3 className="mt-3 font-serif text-2xl">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--landing-muted)]">{step.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-8 text-sm text-[var(--landing-muted)]">{t.codeLabel}</p>
            <p className="num mt-1 text-lg">MAYA-GLOW</p>
            <p className="num text-sm text-[var(--landing-muted)]">/r/MAYA-GLOW</p>
          </Reveal>
        </div>
      </section>

      <section className="landing-cta">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:grid-cols-[0.8fr_1.2fr] md:px-6">
          <Reveal className="landing-photo">
            <Image src="/images/landing/creator-card-1.webp" alt={t.packAlt} width={1328} height={1760} className="h-auto w-full object-cover" />
          </Reveal>
          <Reveal delay={0.09}>
            <p className="eyebrow">{t.ctaEyebrow}</p>
            <h2 id="final-cta-heading" className="mt-3 max-w-xl font-serif text-[36px] leading-[1.02] sm:text-5xl">{t.ctaTitle}</h2>
            <p className="mt-4 max-w-lg text-base leading-7">{t.ctaBody}</p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link href="/signup" className="hero-primary">{t.joinCreator}</Link>
              <Link href="/login" className="underline underline-offset-4">{t.signIn}</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
