"use client";

import { useEffect, useRef, useCallback } from "react";

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
}

const COUNT = 45;

export function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);

  const resize = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    c.width = window.innerWidth;
    c.height = window.innerHeight;
  }, []);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d", { alpha: true })!;
    resize();

    const stars: Star[] = Array.from({ length: COUNT }, () => ({
      x: Math.random() * c.width,
      y: Math.random() * c.height,
      r: 0.4 + Math.random() * 1,
      alpha: 0.15 + Math.random() * 0.3,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0003 + Math.random() * 0.0006,
    }));

    const tick = (now: number) => {
      ctx.clearRect(0, 0, c.width, c.height);

      for (const s of stars) {
        const twinkle = 0.5 + 0.5 * Math.sin(now * s.speed + s.phase);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(140, 180, 255, ${s.alpha * twinkle})`;
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resize);
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, [resize]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0"
      style={{ opacity: 0.5 }}
      aria-hidden
    />
  );
}
