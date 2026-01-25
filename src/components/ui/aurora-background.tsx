'use client';

import { cn } from "@/utils/cn";
import React, { ReactNode, useEffect, useState } from "react";
import { motion } from "framer-motion";

interface AuroraBackgroundProps extends React.HTMLProps<HTMLDivElement> {
    children?: ReactNode;
    showRadialGradient?: boolean;
}

// Sumerian/Cuneiform-like characters for the "futuristic ancient" vibe
const GLYPHS = ["ⴰ", "ⴱ", "ⴳ", "ⴷ", "ⴹ", "ⴻ", "ⴼ", "ⴽ", "ⵊ", "ⵍ", "ⵎ", "ⵏ", "ⵥ", "ⵕ", "ⵖ", "ⵜ", "ⵡ", "ⵢ", "ⵣ"];

export const AuroraBackground = ({
    className,
    children,
    showRadialGradient = true,
    ...props
}: AuroraBackgroundProps) => {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({
                x: e.clientX / window.innerWidth,
                y: e.clientY / window.innerHeight,
            });
        };
        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    return (
        <div
            className={cn(
                "relative flex flex-col items-center justify-center min-h-screen w-full text-slate-950 transition-colors overflow-hidden",
                className
            )}
            style={{
                background: 'linear-gradient(135deg, #020617 0%, #1e1b4b 50%, #4c1d95 100%)',
                backgroundColor: '#020617'
            }}
            {...props}
        >
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Aurora Glows */}
                <div
                    className={cn(
                        `
            [--white-gradient:repeating-linear-gradient(100deg,var(--white)_0%,var(--white)_7%,var(--transparent)_10%,var(--transparent)_12%,var(--white)_16%)]
            [--dark-gradient:repeating-linear-gradient(100deg,var(--black)_0%,var(--black)_7%,var(--transparent)_10%,var(--transparent)_12%,var(--black)_16%)]
            [--aurora:repeating-linear-gradient(100deg,#60a5fa_10%,#e879f9_15%,#60a5fa_20%,#a78bfa_25%,#60a5fa_30%)]
            [background-image:var(--white-gradient),var(--aurora)]
            dark:[background-image:var(--dark-gradient),var(--aurora)]
            [background-size:300%,_200%]
            [background-position:50%_50%,_50%_50%]
            filter blur-[10px]
            after:content-[''] after:absolute after:inset-0 after:[background-image:var(--white-gradient),var(--aurora)] 
            after:dark:[background-image:var(--dark-gradient),var(--aurora)]
            after:[background-size:200%,_100%] 
            after:animate-aurora after:[background-attachment:fixed]
            pointer-events-none
            absolute -inset-[10px] opacity-100 will-change-transform`,

                        showRadialGradient &&
                        `[mask-image:radial-gradient(ellipse_at_100%_0%,black_10%,var(--transparent)_70%)]`
                    )}
                ></div>

                {/* Floating Glyphs (Sumerian Style) */}
                <div className="absolute inset-0 z-0 opacity-10">
                    {GLYPHS.map((glyph, i) => (
                        <motion.div
                            key={i}
                            className="absolute text-white font-mono text-2xl select-none"
                            initial={{
                                x: Math.random() * 100 + "%",
                                y: Math.random() * 100 + "%",
                                rotate: Math.random() * 360
                            }}
                            animate={{
                                y: [null, Math.random() * 100 + "%"],
                                x: [null, Math.random() * 100 + "%"],
                                rotate: [null, Math.random() * 360]
                            }}
                            transition={{
                                duration: Math.random() * 100 + 50,
                                repeat: Infinity,
                                ease: "linear"
                            }}
                            style={{
                                left: `${(i * 7) % 100}%`,
                                top: `${(i * 13) % 100}%`,
                            }}
                        >
                            {glyph}
                        </motion.div>
                    ))}
                </div>

                {/* Abstract Tattoo Lines */}
                <div className="absolute inset-0 z-0 opacity-20">
                    <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <motion.path
                            d="M0,50 Q250,0 500,50 T1000,50"
                            stroke="white"
                            strokeWidth="0.5"
                            fill="none"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 0.3 }}
                            transition={{ duration: 5, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                        />
                        <motion.path
                            d="M1000,200 Q750,250 500,200 T0,200"
                            stroke="white"
                            strokeWidth="0.5"
                            fill="none"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 0.2 }}
                            transition={{ duration: 7, delay: 1, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                        />
                    </svg>
                </div>

                {/* Noise & Grid */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)]"></div>
            </div>

            <div className="relative z-10 w-full">{children}</div>
        </div>
    );
};
