"use client";

import { motion, type MotionValue, useTransform } from "framer-motion";
import { IndianRupee, Award, TrendingUp, MapPin } from "lucide-react";

interface CardDef {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  x: string;
  y: string;
  rotate: number;
  parallaxFactor: number;
  delay: number;
}

const cards: CardDef[] = [
  {
    icon: <IndianRupee className="h-3.5 w-3.5" />,
    label: "Revenue",
    value: "₹301.6 Cr",
    color: "#3b82f6",
    x: "-38%",
    y: "-55%",
    rotate: -6,
    parallaxFactor: 0.12,
    delay: 0.6,
  },
  {
    icon: <Award className="h-3.5 w-3.5" />,
    label: "Top Product",
    value: "Bread",
    color: "#a78bfa",
    x: "32%",
    y: "-40%",
    rotate: 5,
    parallaxFactor: -0.08,
    delay: 0.8,
  },
  {
    icon: <TrendingUp className="h-3.5 w-3.5" />,
    label: "Growth",
    value: "+15% YoY",
    color: "#10b981",
    x: "-35%",
    y: "45%",
    rotate: 4,
    parallaxFactor: -0.1,
    delay: 1.0,
  },
  {
    icon: <MapPin className="h-3.5 w-3.5" />,
    label: "Coverage",
    value: "4 Regions",
    color: "#f59e0b",
    x: "36%",
    y: "50%",
    rotate: -4,
    parallaxFactor: 0.06,
    delay: 1.2,
  },
];

interface Props {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}

function FloatingCard({ card, index, mouseX, mouseY }: { card: CardDef; index: number; mouseX: MotionValue<number>; mouseY: MotionValue<number> }) {
  const px = useTransform(mouseX, (v) => v * card.parallaxFactor);
  const py = useTransform(mouseY, (v) => v * card.parallaxFactor * 0.8);

  return (
    <motion.div
      className="pointer-events-none absolute z-[5]"
      style={{
        left: `calc(50% + ${card.x})`,
        top: `calc(50% + ${card.y})`,
        x: px,
        y: py,
      }}
      initial={{ opacity: 0, scale: 0.6, rotate: card.rotate + 10 }}
      animate={{ opacity: 1, scale: 1, rotate: card.rotate }}
      transition={{
        type: "spring" as const,
        damping: 18,
        stiffness: 70,
        delay: card.delay,
      }}
    >
      <motion.div
        animate={{ y: [0, -6, 0, 5, 0] }}
        transition={{
          duration: 6 + index * 0.8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2.5 shadow-lg backdrop-blur-sm"
      >
        <div
          className="flex h-7 w-7 items-center justify-center rounded-lg"
          style={{ background: `${card.color}20`, color: card.color }}
        >
          {card.icon}
        </div>
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
            {card.label}
          </p>
          <p className="text-sm font-bold" style={{ color: card.color }}>
            {card.value}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function FloatingCards({ mouseX, mouseY }: Props) {
  return (
    <>
      {cards.map((card, i) => (
        <FloatingCard key={i} card={card} index={i} mouseX={mouseX} mouseY={mouseY} />
      ))}
    </>
  );
}
