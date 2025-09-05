"use client";

import { motion } from "framer-motion";
import type { Likert, Question } from "./questions";
import OptionGrid from "./OptionGrid";

const scale: { value: Likert; label: string }[] = [
  { value: 1, label: "Strongly Disagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly Agree" },
];

export default function QuestionCard({
  question,
  value,
  onChange,
}: {
  question: Question;
  value: Likert | string | null;
  onChange: (v: Likert | string) => void;
}) {
  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, y: 8, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.99 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-foreground/10 bg-gradient-to-b from-background/60 to-background/30 p-6 backdrop-blur shadow-sm"
    >
      <h3 className="text-lg font-medium">{question.text}</h3>
      {question.kind === "mcq" ? (
        <OptionGrid
          options={question.options}
          value={typeof value === "string" ? value : null}
          onChange={(v) => onChange(v)}
        />
      ) : (
        <div className="mt-6 grid grid-cols-5 gap-3">
          {scale.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange(opt.value)}
              className={`rounded-xl px-3 py-3 text-xs md:text-sm transition ${
                value === opt.value
                  ? "bg-gradient-to-br from-purple-600 to-sky-600 text-white shadow"
                  : "bg-background/60 text-foreground/80 border border-foreground/10 hover:bg-background"
              }`}
            >
              <span className="block md:hidden">{opt.value}</span>
              <span className="hidden md:block">{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}
