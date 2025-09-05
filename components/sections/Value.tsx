"use client";

import { motion } from "framer-motion";

export default function Value() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-6 py-20">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <motion.div
          className="order-2 md:order-1"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-balance text-3xl font-semibold md:text-4xl">
            Choose the Right Course. Build the Right Future.
          </h2>
          <p className="mt-3 text-sm text-foreground/70">
            Wayfinder helps students discover the best-fit courses by aligning
            strengths, interests, and goals—with clarity you can act on today.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-foreground/80">
            <li>
              • Smart Course Matches: Get tailored course suggestions across
              medicine, engineering, and beyond.
            </li>
            <li>
              • Strength-to-Course Mapping: See exactly why each course fits
              your skills and mindset.
            </li>
            <li>
              • Clear Next Steps: Know the prerequisites, skill gaps, and
              roadmap to get started.
            </li>
            <li>
              • Confidence Meter: Understand how strongly you match each course
              before you commit.
            </li>
          </ul>
        </motion.div>
        <motion.div
          className="order-1 md:order-2"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: 0.05 }}
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-foreground/10 bg-gradient-to-br from-background/60 to-background/20 p-4 shadow-sm">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-600/10 via-transparent to-transparent" />
            <div className="h-full w-full rounded-xl bg-gradient-to-br from-purple-600/20 to-sky-600/20" />
            <div className="pointer-events-none absolute inset-4 rounded-xl border border-foreground/10" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="rounded-xl border border-foreground/10 bg-background/60 px-4 py-3 text-center text-sm backdrop-blur">
                <p className="font-medium">Top Matches</p>
                <p className="mt-1 text-foreground/70">
                  BTech Computer Science • MBBS • BSc Biotechnology
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
