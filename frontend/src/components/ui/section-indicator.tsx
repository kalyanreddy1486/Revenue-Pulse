"use client";

import { motion } from "framer-motion";

interface Props {
  number: string;
  title: string;
  subtitle?: string;
  color?: string;
}

export function SectionIndicator({ number, title, subtitle, color = "#3b82f6" }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring" as const, damping: 22, stiffness: 80 }}
      className="mb-5 flex items-start gap-4"
    >
      <span className="section-number select-none font-mono text-5xl font-black leading-none text-white/[0.06] sm:text-6xl lg:text-7xl">
        {number}
      </span>
      <div className="pt-1.5">
        <div className="flex items-center gap-2.5">
          <div
            className="h-4 w-[3px] rounded-full"
            style={{ background: `linear-gradient(180deg, ${color}, transparent)` }}
          />
          <h2 className="text-base font-semibold tracking-tight text-zinc-100 sm:text-lg">
            {title}
          </h2>
        </div>
        {subtitle && (
          <p className="mt-0.5 pl-[15px] text-[11px] text-zinc-500">{subtitle}</p>
        )}
      </div>
    </motion.div>
  );
}
