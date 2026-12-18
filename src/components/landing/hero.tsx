"use client";

import { useMemo } from "react";
import Image from "next/image";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from "framer-motion";
import { ShimmerLink } from "./shimmer-button";

export function EditorialHero() {
  const reduce = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const headline = "YAS Content";
  const words = useMemo(() => headline.split(" "), []);
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${mouseX}px ${mouseY}px, rgba(255,46,166,0.22), transparent 70%)`;

  return (
    <section
      className="relative min-h-[100svh] overflow-hidden"
      onMouseMove={(event) => {
        if (reduce) return;
        const rect = event.currentTarget.getBoundingClientRect();
        mouseX.set(event.clientX - rect.left);
        mouseY.set(event.clientY - rect.top);
      }}
    >
      <Image
        src="/images/landing/hero-editorial.webp"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-[62%_center]"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,#03080A_0%,rgba(3,8,10,0.92)_34%,rgba(3,8,10,0.45)_68%,rgba(3,8,10,0.2)_100%)] max-lg:bg-[linear-gradient(180deg,rgba(3,8,10,0.35)_0%,rgba(3,8,10,0.88)_58%,#03080A_100%)]" />
      {!reduce ? (
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 opacity-80" style={{ background: spotlight }} />
      ) : null}
      <div className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-4 py-16 md:px-6 lg:justify-center lg:py-24">
        <p className="num text-xs tracking-[0.16em] text-[#FCFCFE]/80">YAS MARKETING</p>
        <h1 className="mt-4 max-w-3xl text-[44px] font-bold leading-[1.05] tracking-[-0.04em] text-[#FCFCFE] sm:text-[64px] lg:text-[80px]">
          {words.map((word, index) => (
            <motion.span
              key={word}
              className="mr-[0.22em] inline-block last:mr-0"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, filter: "blur(8px)" }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: reduce ? 0.15 : 0.45, delay: reduce ? 0 : index * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              {word}
            </motion.span>
          ))}
        </h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-[#FCFCFE]/88 sm:text-lg">
          Turn brand deals, master and child discount codes, and /r/[code] links into sales you can measure.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <ShimmerLink href="/signup">Join as a creator</ShimmerLink>
          <a href="/login" className="inline-flex h-11 items-center rounded-[6px] border border-[#FCFCFE]/30 px-4 text-sm font-medium text-[#FCFCFE]">
            Sign in
          </a>
        </div>
      </div>
    </section>
  );
}
