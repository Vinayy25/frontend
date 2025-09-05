"use client";

import { motion } from "framer-motion";

export default function OptionGrid({
  options,
  value,
  onChange,
}: {
  options: string[]; // expects 4 options
  value: string | null;
  onChange: (v: string) => void;
}) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-3">
      {options.map((opt, idx) => {
        const active = value === opt;
        return (
          <motion.button
            whileTap={{ scale: 0.98 }}
            key={`${idx}-${opt}`}
            onClick={() => onChange(opt)}
            className={`flex min-h-16 items-center justify-center rounded-xl px-4 py-4 text-sm transition ${
              active
                ? "bg-gradient-to-br from-purple-600 to-sky-600 text-white shadow"
                : "bg-background/60 text-foreground/80 border border-foreground/10 hover:bg-background"
            }`}
          >
            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full border border-foreground/20 text-xs opacity-80">
              {idx + 1}
            </span>
            <span className="text-left">{opt}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
