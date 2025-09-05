"use client";

import { motion } from "framer-motion";
type Testimonial = {
  quote: string;
  author: string;
  role: string;
};

const testimonials: Testimonial[] = [
  {
    quote:
      "I was so stressed about choosing a major. Pathfinder helped me see a connection between my interests and actual careers I'd never considered.",
    author: "Priya S.",
    role: "12th Grade Student",
  },
  {
    quote:
      "The job market felt overwhelming. This was more than a quiz; it was like a consultation that gave me the confidence to apply for roles that truly fit me.",
    author: "Alex C.",
    role: "Recent Graduate",
  },
  {
    quote:
      "After 10 years in marketing, I felt stuck. The assessment uncovered motivations I'd ignored for years and pointed me toward a new path. It was eye-opening.",
    author: "David L.",
    role: "Marketing Professional",
  },
];

export default function SocialProof() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="text-balance text-center text-3xl font-semibold md:text-4xl">
        Hear From Those Who&#39;ve Found Their Way
      </h2>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {testimonials.map((t, idx) => (
          <motion.figure
            key={t.author}
            className="rounded-2xl border border-foreground/10 bg-background/50 p-6 shadow-sm backdrop-blur"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: idx * 0.05 }}
          >
            <blockquote className="text-sm text-foreground/80">
              “{t.quote}”
            </blockquote>
            <figcaption className="mt-4 text-sm font-medium">
              {t.author}
              <span className="block text-foreground/60">{t.role}</span>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}
