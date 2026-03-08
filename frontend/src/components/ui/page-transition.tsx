"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface Props {
  active: boolean;
  originX: number;
  originY: number;
  onComplete: () => void;
}

const DURATION = 1200;
const PARTICLE_COUNT = 60;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  decay: number;
  hue: number;
}

export function PageTransition({ active, originX, originY, onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const maxRadius = Math.hypot(
      Math.max(originX, canvas.width - originX),
      Math.max(originY, canvas.height - originY)
    ) * 1.2;

    const particles: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 6;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 1.5 + Math.random() * 3,
        alpha: 0.8 + Math.random() * 0.2,
        decay: 0.008 + Math.random() * 0.012,
        hue: 200 + Math.random() * 40,
      });
    }

    let startTime = 0;
    let rafId: number;

    const tick = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / DURATION, 1);

      const eased = 1 - Math.pow(1 - progress, 3);

      const currentRadius = eased * maxRadius;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const ringGrad = ctx.createRadialGradient(
        originX, originY, Math.max(0, currentRadius - 60),
        originX, originY, currentRadius + 30
      );
      ringGrad.addColorStop(0, "rgba(80, 140, 255, 0)");
      ringGrad.addColorStop(0.4, `rgba(100, 170, 255, ${0.4 * (1 - progress)})`);
      ringGrad.addColorStop(0.7, `rgba(180, 210, 255, ${0.6 * (1 - progress)})`);
      ringGrad.addColorStop(1, "rgba(100, 160, 255, 0)");

      ctx.beginPath();
      ctx.arc(originX, originY, currentRadius + 30, 0, Math.PI * 2);
      ctx.fillStyle = ringGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(originX, originY, currentRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(160, 200, 255, ${0.7 * (1 - progress)})`;
      ctx.lineWidth = 3 * (1 - progress);
      ctx.shadowColor = "rgba(100, 160, 255, 0.8)";
      ctx.shadowBlur = 20 * (1 - progress);
      ctx.stroke();
      ctx.shadowBlur = 0;

      const fillAlpha = eased * 0.95;
      const fillGrad = ctx.createRadialGradient(
        originX, originY, 0,
        originX, originY, currentRadius
      );
      fillGrad.addColorStop(0, `rgba(8, 10, 18, ${fillAlpha})`);
      fillGrad.addColorStop(0.7, `rgba(6, 8, 16, ${fillAlpha})`);
      fillGrad.addColorStop(1, `rgba(4, 6, 14, ${fillAlpha * 0.9})`);

      ctx.beginPath();
      ctx.arc(originX, originY, currentRadius, 0, Math.PI * 2);
      ctx.fillStyle = fillGrad;
      ctx.fill();

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.98;
        p.vy *= 0.98;
        p.alpha -= p.decay;

        if (p.alpha > 0) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * p.alpha, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${p.hue}, 70%, 70%, ${p.alpha})`;
          ctx.shadowColor = `hsla(${p.hue}, 80%, 60%, ${p.alpha * 0.8})`;
          ctx.shadowBlur = 8;
          ctx.fill();
        }
      }
      ctx.shadowBlur = 0;

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.fillStyle = "rgba(8, 10, 18, 1)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        onComplete();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [originX, originY, onComplete]);

  useEffect(() => {
    if (!active) return;
    const tid = setTimeout(() => setVisible(true), 0);
    const cleanup = animate();
    return () => {
      clearTimeout(tid);
      cleanup?.();
    };
  }, [active, animate]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[9998]"
      aria-hidden
    />
  );
}
