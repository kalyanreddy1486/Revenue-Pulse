"use client";

import { useRef, useState, type ReactNode, type MouseEvent } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

interface Props {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  delay?: number;
}

const springCfg = { damping: 18, stiffness: 120, mass: 0.5 };

export function MotionCard({ children, className, glowColor = "#3b82f6", delay = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const posRef = useRef({ x: 0, y: 0 });
  const spotRef = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, springCfg);
  const springY = useSpring(rotateY, springCfg);

  const handleMove = (e: MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    posRef.current = { x, y };
    const cx = rect.width / 2, cy = rect.height / 2;
    rotateX.set(((y - cy) / cy) * -5);
    rotateY.set(((x - cx) / cx) * 5);

    if (spotRef.current) {
      spotRef.current.style.background =
        `radial-gradient(500px circle at ${x}px ${y}px, ${glowColor}18, transparent 40%)`;
    }
  };

  const handleLeave = () => {
    setHovering(false);
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={handleLeave}
      initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring" as const, damping: 22, stiffness: 80, delay }}
      whileHover={{ y: -4 }}
      className={cn("group relative overflow-hidden rounded-2xl glass-card", className)}
      style={{
        perspective: 800,
        rotateX: springX,
        rotateY: springY,
        transformStyle: "preserve-3d",
      }}
    >
      {/* Mouse spotlight -- only visible on hover, no React re-render */}
      <div
        ref={spotRef}
        className="pointer-events-none absolute -inset-px z-0 rounded-2xl transition-opacity duration-300"
        style={{ opacity: hovering ? 1 : 0 }}
      />

      {/* Top edge highlight */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${glowColor}40, transparent)`,
          opacity: 0.5,
        }}
      />

      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
