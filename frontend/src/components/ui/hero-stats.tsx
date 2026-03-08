"use client";

import { type ReactNode, useRef } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { AnimatedCounter } from "./animated-counter";
import { Sparkline } from "./sparkline";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatProps {
  label: string;
  value?: number;
  textValue?: string;
  prefix?: string;
  suffix?: string;
  color: string;
  sparkData?: number[];
  badge?: string;
  icon: ReactNode;
  trend?: number;
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15, delayChildren: 0.2 } },
};

const item = {
  hidden: { opacity: 0, y: 36, filter: "blur(10px)", scale: 0.92 },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    scale: 1,
    transition: { type: "spring" as const, damping: 18, stiffness: 65 },
  },
};

export function HeroStats({ stats }: { stats: StatProps[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const meshX = useTransform(mouseX, (v) => v * 0.04);
  const meshY = useTransform(mouseY, (v) => v * 0.04);

  const handleMouseMove = (e: React.MouseEvent) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative mb-10 overflow-hidden rounded-3xl border border-white/[0.06]"
    >
      <motion.div
        className="mesh-gradient absolute inset-0 opacity-50"
        style={{ x: meshX, y: meshY }}
      />
      <div className="absolute inset-0 bg-[#080810]/60" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#080810] to-transparent" />

      <motion.div
        className="relative z-10 grid grid-cols-2 gap-4 px-5 py-10 sm:gap-6 sm:px-10 sm:py-14 lg:grid-cols-4"
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-40px" }}
      >
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            variants={item}
            className="group relative flex flex-col gap-2 rounded-2xl border border-white/[0.04] bg-white/[0.02] p-4 sm:gap-3 sm:p-5"
          >
            <div
              className="absolute inset-x-0 top-0 h-px rounded-t-2xl"
              style={{ background: `linear-gradient(90deg, transparent, ${stat.color}40, transparent)` }}
            />

            {/* Label row */}
            <div className="flex items-center gap-2">
              <div
                className="flex h-7 w-7 items-center justify-center rounded-lg"
                style={{ background: `${stat.color}15` }}
              >
                {stat.icon}
              </div>
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-500">
                {stat.label}
              </span>
              {stat.badge && (
                <span
                  className="rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase"
                  style={{ background: `${stat.color}20`, color: stat.color }}
                >
                  {stat.badge}
                </span>
              )}
            </div>

            {/* Value + Trend */}
            {stat.value != null && stat.value > 0 ? (
              <div className="flex items-end gap-2">
                <div
                  className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl"
                  style={{
                    color: stat.color,
                    "--glow-color": `${stat.color}40`,
                  } as React.CSSProperties}
                >
                  <AnimatedCounter
                    value={stat.value}
                    prefix={stat.prefix ?? ""}
                    suffix={stat.suffix ?? ""}
                    decimals={1}
                  />
                </div>
                {stat.trend != null && (
                  <span className={`mb-2 ${stat.trend >= 0 ? "trend-badge trend-badge-up" : "trend-badge trend-badge-down"}`}>
                    {stat.trend >= 0 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {stat.trend >= 0 ? "+" : ""}{stat.trend.toFixed(1)}%
                  </span>
                )}
              </div>
            ) : stat.textValue ? (
              <p
                className="text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl"
                style={{
                  color: stat.color,
                  "--glow-color": `${stat.color}40`,
                } as React.CSSProperties}
              >
                {stat.textValue}
              </p>
            ) : null}

            {/* Sparkline */}
            {stat.sparkData && stat.sparkData.length > 2 && (
              <div className="mt-auto pt-2">
                <Sparkline
                  data={stat.sparkData}
                  color={stat.color}
                  width={160}
                  height={28}
                />
              </div>
            )}
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
