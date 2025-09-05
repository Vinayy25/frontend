"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { GlowingEffect } from "@/components/ui/glowing-effect";

export default function Pricing() {
  return (
    <section id="pricing" className="mx-auto max-w-6xl px-6 py-20">
      <div className="text-center">
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="text-3xl font-semibold md:text-4xl"
        >
          Simple, student-friendly pricing
        </motion.h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-foreground/70">
          Pay once, take the full assessment, and get a course-mapped roadmap
          tailored to you.
        </p>
      </div>

      <div className="mt-10 grid items-stretch gap-6 md:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
          className="md:col-span-1"
        >
          <div className="h-full rounded-2xl border border-foreground/10 bg-gradient-to-b from-background/60 to-background/30 p-6 shadow-sm">
            <p className="text-sm font-medium">What you get</p>
            <ul className="mt-3 space-y-2 text-sm text-foreground/80">
              <li>• Full assessment session</li>
              <li>• Course recommendations with confidence</li>
              <li>• Strength-to-course mapping</li>
              <li>• Next steps and prerequisites</li>
              <li>• Save results to your history</li>
            </ul>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="md:col-span-2"
        >
          <div className="relative overflow-hidden rounded-2xl border border-foreground/10 bg-gradient-to-br from-purple-600/10 via-background/60 to-sky-600/10 p-1 shadow-sm">
            <GlowingEffect glow disabled={false} proximity={80} spread={50} inactiveZone={0.01} />
            <div className="relative flex flex-col gap-6 rounded-2xl bg-background/70 p-8 backdrop-blur md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-medium text-foreground/80">
                  Per session
                </p>
                <div className="mt-1 flex items-end gap-2">
                  <span className="text-4xl font-semibold">₹500</span>
                  <span className="mb-1 text-xs text-foreground/60">
                    one-time
                  </span>
                </div>
                <p className="mt-2 max-w-md text-sm text-foreground/70">
                  Start your assessment now. Pay once, get your complete,
                  personalized course roadmap.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/guide"
                  className="rounded-full bg-gradient-to-r from-purple-600 to-sky-600 px-6 py-2 text-sm text-white shadow-sm"
                >
                  Begin Assessment
                </Link>
                <Link
                  href="#features"
                  className="rounded-full border border-foreground/15 px-5 py-2 text-sm"
                >
                  See what’s included
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
