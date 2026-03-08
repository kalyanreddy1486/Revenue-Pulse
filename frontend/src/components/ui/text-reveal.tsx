"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Props {
  text: string;
  className?: string;
  letterClassName?: string;
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
}

const container = {
  hidden: {},
  show: (delay: number) => ({
    transition: { staggerChildren: 0.035, delayChildren: delay },
  }),
};

const letter = {
  hidden: { opacity: 0, y: 24, filter: "blur(10px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { type: "spring" as const, damping: 18, stiffness: 90 },
  },
};

export function TextReveal({ text, className, letterClassName, delay = 0, as: Tag = "h1" }: Props) {
  return (
    <Tag className={cn("flex flex-wrap justify-center", className)} aria-label={text}>
      <motion.span
        variants={container}
        custom={delay}
        initial="hidden"
        animate="show"
        className="flex flex-wrap justify-center"
      >
        {text.split("").map((char, i) => (
          <motion.span
            key={i}
            variants={letter}
            className={cn(
              char === " " ? "mr-[0.25em]" : "inline-block",
              letterClassName
            )}
            aria-hidden
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        ))}
      </motion.span>
    </Tag>
  );
}
