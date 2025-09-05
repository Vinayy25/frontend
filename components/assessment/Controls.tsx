"use client";

import { motion } from "framer-motion";

export default function Controls({
  canPrev,
  canNext,
  onPrev,
  onNext,
  isLast,
}: {
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  isLast: boolean;
}) {
  return (
    <div className="mt-6 flex items-center justify-between">
      <button
        disabled={!canPrev}
        onClick={onPrev}
        className="rounded-full border border-foreground/15 px-5 py-2 text-sm text-foreground/80 disabled:opacity-40"
      >
        Previous
      </button>
      <motion.button
        whileTap={{ scale: 0.98 }}
        disabled={!canNext}
        onClick={onNext}
        className="rounded-full bg-gradient-to-r from-purple-600 to-sky-600 px-6 py-2 text-sm text-white disabled:opacity-40"
      >
        {isLast ? "Finish" : "Next"}
      </motion.button>
    </div>
  );
}
