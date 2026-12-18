"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Sparkles, Store, Users } from "lucide-react";

function Beam({
  containerRef,
  fromRef,
  toRef,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
  fromRef: React.RefObject<HTMLDivElement | null>;
  toRef: React.RefObject<HTMLDivElement | null>;
}) {
  const id = useId();
  const reduce = useReducedMotion();
  const [d, setD] = useState("");
  const [box, setBox] = useState({ width: 0, height: 0 });
  const update = useCallback(() => {
    const container = containerRef.current;
    const from = fromRef.current;
    const to = toRef.current;
    if (!container || !from || !to) return;
    const base = container.getBoundingClientRect();
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    setBox({ width: base.width, height: base.height });
    const startX = a.left - base.left + a.width / 2;
    const startY = a.top - base.top + a.height / 2;
    const endX = b.left - base.left + b.width / 2;
    const endY = b.top - base.top + b.height / 2;
    const controlX = (startX + endX) / 2;
    const controlY = (startY + endY) / 2 - 24;
    setD(`M ${startX},${startY} Q ${controlX},${controlY} ${endX},${endY}`);
  }, [containerRef, fromRef, toRef]);

  useEffect(() => {
    update();
    const observer = new ResizeObserver(update);
    if (containerRef.current) observer.observe(containerRef.current);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [update, containerRef]);

  return (
    <svg className="pointer-events-none absolute inset-0" width={box.width} height={box.height} aria-hidden>
      <path d={d} stroke="currentColor" className="text-line" strokeWidth="1.5" fill="none" />
      {d && !reduce ? (
        <motion.path
          d={d}
          stroke={`url(#${id})`}
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
          strokeDasharray="45 155"
          initial={{ strokeDashoffset: 200 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 2.6, ease: [0.45, 0.05, 0.55, 0.95], repeat: Infinity }}
        />
      ) : null}
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FF2EA6" stopOpacity="0" />
          <stop offset="40%" stopColor="#FF2EA6" />
          <stop offset="100%" stopColor="#C9187D" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const nodes = [
  { key: "brand", icon: Store, title: "Brand Partner", body: "Master code and the percent-of-sales deal." },
  { key: "yas", icon: Sparkles, title: "YAS Marketing Hub", body: "Campaign, attribution, and the ledger split." },
  { key: "creator", icon: Users, title: "Creator Network", body: "Child code, /r/[code] link, and payout." },
];

export function CommissionFlow() {
  const containerRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLDivElement>(null);
  const yasRef = useRef<HTMLDivElement>(null);
  const creatorRef = useRef<HTMLDivElement>(null);
  const refs = [brandRef, yasRef, creatorRef];
  return (
    <section className="border-y border-line">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <h2 className="max-w-xl text-[32px] font-bold tracking-[-0.025em] sm:text-4xl">Brand, then YAS, then the creator.</h2>
        <div ref={containerRef} className="relative mt-10 grid gap-6 md:grid-cols-3">
          <Beam containerRef={containerRef} fromRef={brandRef} toRef={yasRef} />
          <Beam containerRef={containerRef} fromRef={yasRef} toRef={creatorRef} />
          {nodes.map((node, index) => {
            const Icon = node.icon;
            return (
              <div key={node.key} ref={refs[index]} className="relative z-10 rounded-xl border border-line bg-card p-5">
                <Icon aria-hidden className="h-5 w-5 text-accent" />
                <p className="num mt-4 text-xs text-faint">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-1 text-lg font-semibold tracking-[-0.025em]">{node.title}</h3>
                <p className="mt-2 text-sm text-muted">{node.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
