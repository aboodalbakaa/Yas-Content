"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { arrive, arriveTransition } from "@/lib/motion";

export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAnimate(!media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const classes = className ? `reveal ${className}` : "reveal";
  if (!animate) return <div className={classes}>{children}</div>;
  return (
    <motion.div
      className={classes}
      initial={arrive.hidden}
      whileInView={arrive.show}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ ...arriveTransition, delay }}
    >
      {children}
    </motion.div>
  );
}
