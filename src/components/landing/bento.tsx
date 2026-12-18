"use client";

import Image from "next/image";
import { useState, type MouseEvent, type ReactNode, type TouchEvent } from "react";

const MAGENTA = "255, 46, 166";

function GlowCard({ className = "", children }: { className?: string; children: ReactNode }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);
  const move = (clientX: number, clientY: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    setPos({ x: clientX - rect.left, y: clientY - rect.top });
  };
  const gridMask = `radial-gradient(220px circle at ${pos.x}px ${pos.y}px, black, transparent 75%)`;
  return (
    <div
      onMouseMove={(event: MouseEvent<HTMLDivElement>) => move(event.clientX, event.clientY, event.currentTarget)}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onTouchStart={(event: TouchEvent<HTMLDivElement>) => {
        const touch = event.touches[0];
        if (touch) {
          move(touch.clientX, touch.clientY, event.currentTarget);
          setActive(true);
        }
      }}
      className={`relative rounded-xl ${className}`}
    >
      <div aria-hidden className="absolute inset-0 rounded-xl bg-white/10" />
      <div
        aria-hidden
        className={`absolute inset-0 rounded-xl transition-opacity duration-150 ${active ? "opacity-100" : "opacity-0"}`}
        style={{ background: `radial-gradient(240px circle at ${pos.x}px ${pos.y}px, rgba(${MAGENTA}, 0.95), transparent 70%)` }}
      />
      <div aria-hidden className="absolute inset-px overflow-hidden rounded-[11px] bg-[#080D0F]">
        <div
          className={`absolute inset-0 transition-opacity duration-150 ${active ? "opacity-100" : "opacity-0"}`}
          style={{ background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, rgba(${MAGENTA}, 0.16), transparent 65%)` }}
        />
        <div
          className={`absolute inset-0 transition-opacity duration-150 ${active ? "opacity-100" : "opacity-0"}`}
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            maskImage: gridMask,
            WebkitMaskImage: gridMask,
          }}
        />
      </div>
      <div className="relative z-10 flex h-full flex-col p-5 text-[#FCFCFE]">{children}</div>
    </div>
  );
}

export function PlatformBento() {
  return (
    <section id="workflow" className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <p className="num text-xs tracking-[0.16em] text-faint">THE DESK</p>
      <h2 className="mt-3 max-w-xl text-[32px] font-bold leading-[1.15] tracking-[-0.025em] sm:text-4xl">Four records. One campaign.</h2>
      <div className="mt-8 grid gap-3 lg:grid-cols-6">
        <GlowCard className="min-h-[420px] lg:col-span-4 lg:row-span-2">
          <p className="num text-xs text-[#9FA1A3]">01</p>
          <h3 className="mt-2 text-xl font-semibold tracking-[-0.025em]">Brand deals and master codes</h3>
          <p className="mt-2 max-w-md text-sm leading-6 text-[#C8CACC]">Set a percent-of-sales agreement, the product brief, and one master brand discount code.</p>
          <Image
            src="/images/landing/brand-campaign.webp"
            alt="Glass bottles lit with a magenta streak"
            width={2336}
            height={1752}
            className="mt-5 h-auto w-full rounded-[10px] object-cover"
            style={{ aspectRatio: "2336 / 1752" }}
          />
        </GlowCard>
        <GlowCard className="lg:col-span-2">
          <p className="num text-xs text-[#9FA1A3]">02</p>
          <h3 className="mt-2 text-lg font-semibold tracking-[-0.025em]">Child codes and /r/[code] links</h3>
          <p className="mt-2 text-sm leading-6 text-[#C8CACC]">Every approved creator gets a child code and an attribution link tied back to the master code.</p>
          <p className="num mt-4 text-sm text-[#FCFCFE]">MAYA-GLOW<br />/r/MAYA-GLOW</p>
        </GlowCard>
        <GlowCard className="lg:col-span-2">
          <p className="num text-xs text-[#9FA1A3]">03</p>
          <h3 className="mt-2 text-lg font-semibold tracking-[-0.025em]">Client campaign recap</h3>
          <p className="mt-2 text-sm leading-6 text-[#C8CACC]">Approved posts, usage rights, and a print-ready recap the brand can open without a login.</p>
          <ul className="num mt-4 space-y-1 text-xs text-[#C8CACC]">
            <li>Deliverable proof</li>
            <li>Usage rights</li>
            <li>Print / Save PDF</li>
          </ul>
        </GlowCard>
        <GlowCard className="lg:col-span-6">
          <p className="num text-xs text-[#9FA1A3]">04</p>
          <h3 className="mt-2 text-lg font-semibold tracking-[-0.025em]">KPI proof and the payout waterfall</h3>
          <p className="mt-2 text-sm leading-6 text-[#C8CACC]">Creators log views, likes, and post URLs. Brand, YAS, and creator amounts stay pending, then approved, then paid.</p>
          <div className="num mt-4 grid grid-cols-3 gap-2 text-xs text-[#C8CACC]">
            <span>Brand</span>
            <span>YAS</span>
            <span>Creator</span>
          </div>
        </GlowCard>
      </div>
    </section>
  );
}
