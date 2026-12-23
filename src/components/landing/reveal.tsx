"use client";

import { motion, useReducedMotion } from "framer-motion";
import { arrive, arriveTransition } from "@/lib/motion";

export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={arrive.hidden}
      whileInView={arrive.show}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ ...arriveTransition, delay }}
    >
      {children}
    </motion.div>
  );
}
