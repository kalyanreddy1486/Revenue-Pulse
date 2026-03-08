"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

export function ScrollProgress() {
  const [mounted, setMounted] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const tid = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(tid);
  }, []);

  if (!mounted) return null;

  return (
    <motion.div
      className="scroll-progress"
      style={{ scaleX }}
    />
  );
}
