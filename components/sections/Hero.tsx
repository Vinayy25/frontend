"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import Lottie from "lottie-react";
import { useEffect, useMemo, useState } from "react";

type LottieJSON = Record<string, unknown>;

export default function Hero() {
  const [lottieData, setLottieData] = useState<LottieJSON | null>(null);

  const particles = useMemo(() => {
    const centerX = 200;
    const centerY = 200;
    const particleCount = 48;
    const steps = 24;
    function seeded(i: number) {
      const s = Math.sin(i * 999.733) * 10000;
      return s - Math.floor(s);
    }
    return Array.from({ length: particleCount }).map((_, i) => {
      const baseAngle = (i / particleCount) * Math.PI * 2;
      const radius = 118 + (i % 7) * 4 + seeded(i) * 10;
      const wobble = 4 + seeded(i + 1) * 3;
      const size = 1.6 + (i % 5) * 0.35 + seeded(i + 2) * 0.6;
      const speed = 18 + (i % 6) * 4 + seeded(i + 3) * 10; // seconds per loop
      const x: number[] = [];
      const y: number[] = [];
      for (let j = 0; j < steps; j += 1) {
        const t = (j / steps) * Math.PI * 2;
        const r = radius + Math.sin(t * 3 + baseAngle) * wobble;
        x.push(centerX + r * Math.cos(t + baseAngle));
        y.push(centerY + r * Math.sin(t + baseAngle));
      }
      return { x, y, size, speed, delay: seeded(i + 4) * 3 };
    });
  }, []);

  useEffect(() => {
    let active = true;
    const tryPaths = [
      "/animations/go_to_school_animation.json",
      "/animations/go_to_school_animations.json",
    ];
    (async () => {
      for (const p of tryPaths) {
        try {
          const res = await fetch(p);
          if (res.ok) {
            const json = await res.json();
            if (active) setLottieData(json);
            break;
          }
        } catch {
          // continue
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="relative overflow-hidden">
      {/* Animated background orbs */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-purple-500/30 blur-3xl"
        animate={{ x: [0, 40, -20, 0], y: [0, 20, -20, 0] }}
        transition={{ duration: 20, repeat  : Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-sky-500/25 blur-3xl"
        animate={{ x: [0, -30, 20, 0], y: [0, -10, 30, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative mx-auto max-w-6xl px-6 py-24 md:py-32">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">
              Find the Career That’s{" "}
              <span className="bg-gradient-to-r from-purple-500 to-sky-500 bg-clip-text text-transparent">
                Uniquely You
              </span>
              .
            </h1>
            <p className="mt-5 text-pretty text-base/7 text-foreground/80 md:text-lg/8">
              Stop guessing. Our AI-powered assessment goes beyond personality
              types to reveal your core drivers and match you with a fulfilling
              career path.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <SignedIn>
                <Link
                  href="/guide"
                  className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-sky-600 px-6 py-3 text-white shadow-lg shadow-purple-500/20 transition hover:from-purple-500 hover:to-sky-500"
                >
                  Begin Your Journey
                  <motion.span
                    aria-hidden
                    initial={{ x: 0 }}
                    animate={{ x: [0, 4, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity }}
                  >
                    →
                  </motion.span>
                </Link>
              </SignedIn>
              <SignedOut>
                <SignInButton mode="modal">
                  <button className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-sky-600 px-6 py-3 text-white shadow-lg shadow-purple-500/20 transition hover:from-purple-500 hover:to-sky-500">
                    Begin Your Journey
                    <motion.span
                      aria-hidden
                      initial={{ x: 0 }}
                      animate={{ x: [0, 4, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity }}
                    >
                      →
                    </motion.span>
                  </button>
                </SignInButton>
              </SignedOut>
              <span className="text-sm text-foreground/60">
                No payment required to start.
              </span>
            </div>
          </div>

          {/* Animated constellation + Lottie illustration */}
          <div className="relative">
            <div className="relative aspect-square w-full max-w-[520px]">
              <svg
                className="h-full w-full"
                viewBox="0 0 400 400"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <radialGradient id="glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#a855f7" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.1" />
                  </radialGradient>
                  <filter
                    id="sparkle"
                    x="-20%"
                    y="-20%"
                    width="140%"
                    height="140%"
                  >
                    <feGaussianBlur
                      in="SourceGraphic"
                      stdDeviation="1.2"
                      result="blur"
                    />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <circle
                  cx="200"
                  cy="200"
                  r="160"
                  fill="url(#glow)"
                  opacity="0.25"
                />
                {particles.map((p, i) => (
                  <motion.circle
                    key={`p-${i}`}
                    r={p.size}
                    fill="#fff"
                    filter="url(#sparkle)"
                    initial={{ cx: p.x[0], cy: p.y[0], opacity: 0 }}
                    animate={{
                      cx: p.x,
                      cy: p.y,
                      opacity: [0.45, 1, 0.45],
                      r: [p.size * 0.8, p.size, p.size * 0.8],
                    }}
                    transition={{
                      duration: p.speed,
                      repeat: Infinity,
                      ease: "linear",
                      delay: 0.2 + p.delay,
                    }}
                  />
                ))}
              </svg>
              {/* Lottie schoolboy animation inside the circle */}
              <motion.div
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                style={{ clipPath: "circle(40% at 50% 50%)" }}
                initial={{ y: 6 }}
                animate={{ y: [6, -4, 6] }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <div className="w-[70%] sm:w-[72%] md:w-[75%]">
                  {lottieData ? (
                    <Lottie loop autoplay animationData={lottieData} />
                  ) : null}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
