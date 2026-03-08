"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface Props {
  headline: string;
  detail: string;
  color?: string;
}

export function InsightCallout({ headline, detail, color = "#3b82f6" }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring" as const, damping: 20, stiffness: 80 }}
      className="my-8 flex items-start gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] px-5 py-4 backdrop-blur-sm"
    >
      <div
        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
        style={{ background: `${color}15` }}
      >
        <Sparkles className="h-3.5 w-3.5" style={{ color }} />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-zinc-200">{headline}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">{detail}</p>
      </div>
      <div
        className="absolute left-0 top-0 h-full w-[2px] rounded-full"
        style={{ background: `linear-gradient(180deg, ${color}60, transparent)` }}
      />
    </motion.div>
  );
}
