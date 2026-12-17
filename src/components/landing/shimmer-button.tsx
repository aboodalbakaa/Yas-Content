"use client";

import Link from "next/link";
import { cn } from "@/utils/cn";

type Props = {
  href: string;
  children: React.ReactNode;
  className?: string;
  shimmerColor?: string;
  background?: string;
};

export function ShimmerLink({
  href,
  children,
  className,
  shimmerColor = "#FF2EA6",
  background = "#03080A",
}: Props) {
  return (
    <Link
      href={href}
      style={{
        ["--spread" as string]: "90deg",
        ["--shimmer-color" as string]: shimmerColor,
        ["--radius" as string]: "6px",
        ["--speed" as string]: "3s",
        ["--cut" as string]: "1px",
        ["--bg" as string]: background,
      }}
      className={cn(
        "group relative z-0 inline-flex h-11 cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap border border-white/10 px-4 text-sm font-medium text-[#FCFCFE] [background:var(--bg)] [border-radius:var(--radius)]",
        className,
      )}
    >
      <span className="absolute inset-0 -z-30 overflow-visible blur-[2px] [container-type:size]">
        <span className="absolute inset-0 h-[100cqh] animate-shimmer-slide [aspect-ratio:1]">
          <span className="animate-spin-around absolute -inset-full w-auto [background:conic-gradient(from_calc(270deg-(var(--spread)*0.5)),transparent_0,var(--shimmer-color)_var(--spread),transparent_var(--spread))]" />
        </span>
      </span>
      <span className="relative z-10">{children}</span>
      <span className="absolute -z-20 [background:var(--bg)] [border-radius:var(--radius)] [inset:var(--cut)]" />
    </Link>
  );
}
