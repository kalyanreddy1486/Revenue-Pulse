"use client";

import { motion } from "framer-motion";

interface Props {
  className?: string;
}

export function AnimatedDivider({ className }: Props) {
  return (
    <div className={`flex items-center justify-center py-6 ${className ?? ""}`}>
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, margin: "-20px" }}
        transition={{ type: "spring" as const, damping: 30, stiffness: 60, delay: 0.1 }}
        className="h-px w-full max-w-md"
        style={{
          background: "linear-gradient(90deg, transparent, rgba(99,102,241,0.4) 30%, rgba(139,92,246,0.5) 50%, rgba(16,185,129,0.4) 70%, transparent)",
          transformOrigin: "center",
        }}
      />
    </div>
  );
}
