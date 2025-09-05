"use client";

import { motion } from "framer-motion";

const steps = [
  {
    title: "Build Your Foundation",
    desc: "Answer a series of insightful questions to establish your personality baseline. (~10 minutes)",
  },
  {
    title: "Engage in a Dynamic Dialogue",
    desc: "Interact with our AI as it asks adaptive questions to refine your profile and explore your unique patterns. (~10 minutes)",
  },
  {
    title: "Unlock Your Personal Roadmap",
    desc: "Receive your comprehensive profile and a curated list of career paths that align with your true self.",
  },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="text-balance text-center text-3xl font-semibold md:text-4xl">
        Your Path to Clarity in 3 Simple Steps
      </h2>

      <div className="relative mx-auto mt-12 max-w-5xl">
        <ol className="relative grid gap-8 md:grid-cols-3">
          {steps.map((step, idx) => (
            <motion.li
              key={step.title}
              className="group"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: idx * 0.05 }}
            >
              <div className="flex items-start gap-4">
                <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-sky-600 text-white shadow-md">
                  {idx + 1}
                </div>
                <div>
                  <h3 className="text-lg font-medium">{step.title}</h3>
                  <p className="mt-2 text-sm text-foreground/70">{step.desc}</p>
                </div>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
