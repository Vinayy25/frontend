"use client";

import { motion } from "framer-motion";

export default function Progress({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  const pct = Math.round(((current + 1) / total) * 100);
  return (
    <div className="mx-auto mb-6 w-full max-w-3xl">
      <div className="mb-2 flex items-center justify-between text-xs text-foreground/70">
        <span>
          Question {current + 1} of {total}
        </span>
        <span>{pct}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-foreground/10">
        <motion.div
          className="h-full bg-gradient-to-r from-purple-600 to-sky-600"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>
    </div>
  );
}
