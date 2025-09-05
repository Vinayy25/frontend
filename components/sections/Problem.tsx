"use client";

import { AlertTriangle, Boxes, ListX } from "lucide-react";
import { motion } from "framer-motion";

const items = [
  {
    icon: Boxes,
    title: "Generic Quizzes",
    desc: "Endless multiple-choice questions that result in a four-letter acronym you don't understand.",
  },
  {
    icon: AlertTriangle,
    title: "Conflicting Advice",
    desc: "Feeling pulled between family expectations, societal pressure, and your own passions?",
  },
  {
    icon: ListX,
    title: "Information Overload",
    desc: "Lost in a sea of job titles and career paths with no clear direction on what truly fits?",
  },
];

export default function Problem() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="text-balance text-center text-3xl font-semibold md:text-4xl">
        Tired of Career Advice That Puts You in a Box?
      </h2>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {items.map(({ icon: Icon, title, desc }, idx) => (
          <motion.div
            key={title}
            className="group rounded-2xl border border-foreground/10 bg-background/50 p-6 shadow-sm backdrop-blur transition hover:-translate-y-1 hover:shadow-md"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: idx * 0.05 }}
          >
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600/15 to-sky-600/15">
              <Icon className="h-6 w-6 text-purple-500" />
            </div>
            <h3 className="text-lg font-medium">{title}</h3>
            <p className="mt-2 text-sm text-foreground/70">{desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
