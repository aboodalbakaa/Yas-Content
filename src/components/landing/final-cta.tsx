import Link from "next/link";

export type FinalCtaBannerProps = {
  eyebrow?: string;
  heading?: string;
  body?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  className?: string;
};

export default function FinalCtaBanner({
  eyebrow = "YAS Marketing",
  heading = "Put the next campaign on the desk.",
  body = "Join as a creator, or sign in if YAS already sent you a campaign.",
  primaryLabel = "Join as a creator",
  primaryHref = "/signup",
  secondaryLabel = "Sign in",
  secondaryHref = "/login",
  className = "",
}: FinalCtaBannerProps) {
  return (
    <section className={`landing-cta ${className}`} aria-labelledby="final-cta-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id="final-cta-heading" className="mt-3 max-w-xl font-serif text-[36px] leading-[1.05] sm:text-5xl">{heading}</h2>
      <p className="mt-4 max-w-lg text-base leading-7">{body}</p>
      <div className="mt-8 flex flex-wrap items-center gap-5">
        <Link href={primaryHref} className="hero-primary">{primaryLabel}</Link>
        <Link href={secondaryHref} className="underline underline-offset-4">{secondaryLabel}</Link>
      </div>
    </section>
  );
}
