"use client";

import { useRef, useState, type ReactNode, type MouseEvent } from "react";
import { cn } from "@/lib/utils";

interface Props {
  children: ReactNode;
  className?: string;
  glowColor?: string;
}

export function SpotlightCard({ children, className, glowColor = "#3b82f6" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovering, setHovering] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    const cx = rect.width / 2, cy = rect.height / 2;
    setTilt({
      rx: ((e.clientY - rect.top - cy) / cy) * -5,
      ry: ((e.clientX - rect.left - cx) / cx) * 5,
    });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => { setHovering(false); setTilt({ rx: 0, ry: 0 }); }}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-zinc-700/50 bg-zinc-900/80 backdrop-blur-sm transition-all duration-300",
        hovering && "border-zinc-600/70 shadow-lg",
        className
      )}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        boxShadow: hovering ? `0 8px 40px ${glowColor}15, 0 0 0 1px ${glowColor}20` : undefined,
      }}
    >
      {/* Mouse spotlight */}
      <div
        className="pointer-events-none absolute -inset-px z-0 rounded-2xl transition-opacity duration-500"
        style={{
          opacity: hovering ? 1 : 0,
          background: `radial-gradient(500px circle at ${pos.x}px ${pos.y}px, ${glowColor}12, transparent 45%)`,
        }}
      />
      {/* Top edge glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-px transition-opacity duration-500"
        style={{
          opacity: hovering ? 1 : 0,
          background: `linear-gradient(90deg, transparent, ${glowColor}50, transparent)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
