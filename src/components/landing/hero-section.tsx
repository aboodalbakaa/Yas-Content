'use client';

import { motion, useScroll, useTransform, useSpring, useMotionValue, useMotionTemplate, useInView } from 'framer-motion';
import { MouseEvent, useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Play } from 'lucide-react';

export default function HeroSection({ user, role }: { user: any, role: any }) {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    function handleMouseMove({ currentTarget, clientX, clientY }: MouseEvent) {
        let { left, top } = currentTarget.getBoundingClientRect();
        mouseX.set(clientX - left);
        mouseY.set(clientY - top);
    }

    return (
        <section
            className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-transparent py-24 lg:py-48"
            onMouseMove={handleMouseMove}
            style={{ backgroundColor: 'transparent' }}
        >
            {/* Interactive Background */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]" />
                <motion.div
                    className="pointer-events-none absolute -inset-px transition-opacity duration-300 opacity-100"
                    style={{
                        background: useMotionTemplate`
                            radial-gradient(
                                650px circle at ${mouseX}px ${mouseY}px,
                                rgba(37, 99, 235, 0.15),
                                transparent 80%
                            )
                        `
                    }}
                />
            </div>

            {/* Floating Elements (Background) */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <FloatingShape delay={0} className="top-[10%] left-[5%] w-72 h-72 bg-blue-600/20 blur-[100px]" />
                <FloatingShape delay={2} className="bottom-[10%] right-[5%] w-96 h-96 bg-purple-600/20 blur-[120px]" />
                <FloatingShape delay={1} className="top-[40%] right-[20%] w-32 h-32 bg-cyan-400/10 blur-[60px]" />
            </div>

            {/* Main Content */}
            <div className="relative z-10 flex max-w-5xl flex-col items-center gap-8 px-4 text-center">

                {/* Badge */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-sm font-medium text-blue-400 backdrop-blur-xl"
                >
                    <span className="flex h-2 w-2 rounded-full bg-blue-500 mr-2 animate-pulse"></span>
                    Yas Content Platform v1.0
                </motion.div>

                {/* Hero Title */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="text-5xl font-extrabold tracking-tight sm:text-7xl md:text-8xl bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/40"
                >
                    The Future of <br className="hidden md:block" />
                    <span className="text-primary bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">UGC Marketing</span>
                </motion.h1>

                {/* Description */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="max-w-2xl text-lg text-gray-400 sm:text-xl leading-relaxed"
                >
                    Connect with top-tier creators and launch high-performance campaigns in seconds.
                    Experience the next generation of authentic storytelling.
                </motion.p>

                {/* Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="mt-8 flex flex-col gap-4 sm:flex-row items-center"
                >
                    {!user ? (
                        <>
                            <Link href="/signup?role=brand" className="group relative rounded-full bg-white px-8 py-4 text-lg font-bold text-black transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_40px_rgba(255,255,255,0.5)]">
                                Hire Creators
                                <ArrowRight className="ml-2 inline-block h-5 w-5 transition-transform group-hover:translate-x-1" />
                            </Link>
                            <Link href="/signup?role=creator" className="group rounded-full px-8 py-4 text-lg font-medium text-white transition-all hover:bg-white/10 border border-white/10 backdrop-blur-sm">
                                <span className="flex items-center gap-2">
                                    <Play className="fill-white w-4 h-4 group-hover:scale-110 transition-transform" />
                                    Join as Creator
                                </span>
                            </Link>
                        </>
                    ) : role === 'brand' ? (
                        <Link href="/brand/dashboard" className="group relative rounded-full bg-blue-600 px-8 py-4 text-lg font-bold text-white transition-all hover:bg-blue-500 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(37,99,235,0.5)] hover:shadow-[0_0_40px_rgba(37,99,235,0.7)]">
                            Go to Dashboard
                            <ArrowRight className="ml-2 inline-block h-5 w-5 transition-transform group-hover:translate-x-1" />
                        </Link>
                    ) : (
                        <Link href={`/creators/${user.id}`} className="group relative rounded-full bg-blue-600 px-8 py-4 text-lg font-bold text-white transition-all hover:bg-blue-500 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(37,99,235,0.5)] hover:shadow-[0_0_40px_rgba(37,99,235,0.7)]">
                            My Profile
                            <ArrowRight className="ml-2 inline-block h-5 w-5 transition-transform group-hover:translate-x-1" />
                        </Link>
                    )}
                </motion.div>

                {/* Stats (Animated) */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="mt-16 grid grid-cols-3 gap-8 md:gap-16 border-t border-white/5 pt-8"
                >
                    <StatBox value={1200} suffix="+" label="Creators" />
                    <StatBox value={50000} prefix="$" suffix="+" label="Paid Out" />
                    <StatBox value={98} suffix="%" label="Satisfaction" />
                </motion.div>
            </div>
        </section>
    );
}

function FloatingShape({ className, delay }: { className: string, delay: number }) {
    return (
        <motion.div
            className={`absolute rounded-full opacity-50 ${className}`}
            animate={{
                y: [0, -20, 0],
                scale: [1, 1.1, 1],
                opacity: [0.3, 0.6, 0.3]
            }}
            transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: delay
            }}
        />
    );
}

function StatBox({ value, label, prefix = "", suffix = "" }: { value: number, label: string, prefix?: string, suffix?: string }) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });
    const springValue = useSpring(0, { duration: 2000 });
    const [displayValue, setDisplayValue] = useState("0");

    useEffect(() => {
        if (isInView) {
            springValue.set(value);
        }
    }, [isInView, value, springValue]);

    useEffect(() => {
        return springValue.on("change", (latest) => {
            if (value > 1000 && value < 1000000 && prefix !== "$") {
                // Format 1.2k for creators
                setDisplayValue((latest / 1000).toFixed(1) + "k");
            } else if (prefix === "$") {
                // Format $50k
                setDisplayValue((latest / 1000).toFixed(0) + "k");
            } else {
                setDisplayValue(Math.floor(latest).toString());
            }
        });
    }, [springValue, value, prefix]);

    return (
        <div ref={ref} className="flex flex-col items-center">
            <span className="text-3xl font-bold text-white bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
                {prefix}{displayValue}{suffix}
            </span>
            <span className="text-sm font-medium text-gray-500 uppercase tracking-widest mt-1">
                {label}
            </span>
        </div>
    );
}
