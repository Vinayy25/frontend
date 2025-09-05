"use client";

import { Brain, Eye, MessageSquare } from "lucide-react";
import { motion } from "framer-motion";

const pillars = [
  {
    icon: Brain,
    title: "Scientific Foundation",
    desc: "We start with the validated Big Five model to create a reliable baseline of your core personality traits.",
  },
  {
    icon: Eye,
    title: "Subconscious Exploration",
    desc: "Our unique projective exercise helps uncover hidden motivations and drivers you may not even be aware of.",
  },
  {
    icon: MessageSquare,
    title: "Adaptive AI Dialogue",
    desc: "Experience an assessment that listens. Our AI asks personalized questions that go deeper, creating a profile as unique as you are.",
  },
];

export default function Solution() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="text-balance text-center text-3xl font-semibold md:text-4xl">
        Pathfinder is Different. We Don&#39;t Give You a Label. We Give You a
        Compass.
      </h2>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {pillars.map(({ icon: Icon, title, desc }, idx) => (
          <motion.div
            key={title}
            className="rounded-2xl border border-foreground/10 bg-gradient-to-b from-background/60 to-background/30 p-6 backdrop-blur"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: idx * 0.05 }}
          >
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600/15 to-purple-600/15">
              <Icon className="h-6 w-6 text-sky-500" />
            </div>
            <h3 className="text-lg font-medium">{title}</h3>
            <p className="mt-2 text-sm text-foreground/70">{desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
