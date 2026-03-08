"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { LiquidButton } from "@/components/ui/liquid-glass-button";
import { PageTransition } from "@/components/ui/page-transition";
import { TextReveal } from "@/components/ui/text-reveal";
import { MagneticWrapper } from "@/components/ui/magnetic-wrapper";
import { FloatingCards } from "@/components/ui/floating-cards";

export default function Home() {
  const router = useRouter();
  const [transition, setTransition] = useState<{
    active: boolean;
    x: number;
    y: number;
  }>({ active: false, x: 0, y: 0 });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const orbX1 = useTransform(mouseX, (v) => v * 0.08);
  const orbY1 = useTransform(mouseY, (v) => v * 0.06);
  const orbX2 = useTransform(mouseX, (v) => v * -0.12);
  const orbY2 = useTransform(mouseY, (v) => v * -0.1);
  const orbX3 = useTransform(mouseX, (v) => v * 0.05);
  const orbY3 = useTransform(mouseY, (v) => v * 0.12);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      mouseX.set(e.clientX - cx);
      mouseY.set(e.clientY - cy);
    },
    [mouseX, mouseY]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      setTransition({ active: true, x: e.clientX, y: e.clientY });
    },
    []
  );

  const handleTransitionComplete = useCallback(() => {
    router.push("/dashboard");
  }, [router]);

  return (
    <div
      className="noise-overlay relative flex min-h-svh w-full flex-col items-center justify-center overflow-hidden bg-[#060610]"
      onMouseMove={handleMouseMove}
    >
      {/* Aurora gradient background */}
      <div className="aurora">
        <motion.div className="aurora-blob aurora-blob-1" style={{ x: orbX1, y: orbY1 }} />
        <motion.div className="aurora-blob aurora-blob-2" style={{ x: orbX2, y: orbY2 }} />
        <motion.div className="aurora-blob aurora-blob-3" style={{ x: orbX3, y: orbY3 }} />
        <motion.div className="aurora-blob aurora-blob-4" style={{ x: orbX1, y: orbY2 }} />
      </div>

      {/* Grid pattern overlay */}
      <div className="grid-pattern absolute inset-0" />

      {/* Floating 3D preview cards */}
      <FloatingCards mouseX={mouseX} mouseY={mouseY} />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-5 px-4">
        {/* Brand title */}
        <TextReveal
          text="FreshBite Foods"
          className="text-5xl font-black tracking-tight sm:text-6xl md:text-7xl lg:text-8xl"
          letterClassName="gradient-text"
          delay={0.2}
        />

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ type: "spring" as const, damping: 20, stiffness: 80, delay: 0.8 }}
          className="text-center text-sm font-medium tracking-wide text-zinc-500 sm:text-base md:text-lg"
        >
          Sales Intelligence & Prediction Dashboard
        </motion.p>

        {/* Magnetic Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7, filter: "blur(10px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ type: "spring" as const, damping: 14, stiffness: 70, delay: 1.2 }}
          className="mt-6"
        >
          <MagneticWrapper strength={16}>
            <LiquidButton onClick={handleClick}>
              Explore Dashboard
            </LiquidButton>
          </MagneticWrapper>
        </motion.div>

        {/* Hint text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2, duration: 1 }}
          className="hint-pulse mt-3 text-xs tracking-[0.2em] text-zinc-600 uppercase"
        >
          Click to explore
        </motion.p>
      </div>

      <PageTransition
        active={transition.active}
        originX={transition.x}
        originY={transition.y}
        onComplete={handleTransitionComplete}
      />
    </div>
  );
}
