"use client";

import { useEffect, useRef, useCallback } from "react";

interface Point {
  x: number;
  y: number;
  age: number;
}

const TRAIL_LENGTH = 24;
const POINT_LIFETIME = 500;
const LINE_WIDTH_MAX = 6;
const DOT_RADIUS = 7;

export function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const points = useRef<Point[]>([]);
  const mouse = useRef({ x: -100, y: -100 });
  const smooth = useRef({ x: -100, y: -100 });
  const rafId = useRef(0);
  const lastTime = useRef(0);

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

    const onMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
    };
    const onLeave = () => {
      mouse.current.x = -200;
      mouse.current.y = -200;
    };

    const tick = (now: number) => {
      const dt = Math.min(now - (lastTime.current || now), 50);
      lastTime.current = now;

      smooth.current.x += (mouse.current.x - smooth.current.x) * 0.35;
      smooth.current.y += (mouse.current.y - smooth.current.y) * 0.35;

      const { x, y } = smooth.current;
      const last = points.current[points.current.length - 1];
      if (!last || Math.hypot(x - last.x, y - last.y) > 2) {
        points.current.push({ x, y, age: 0 });
        if (points.current.length > TRAIL_LENGTH) points.current.shift();
      }

      for (const p of points.current) p.age += dt;
      points.current = points.current.filter((p) => p.age < POINT_LIFETIME);

      ctx.clearRect(0, 0, c.width, c.height);

      const pts = points.current;
      if (pts.length > 1) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1];
          const p1 = pts[i];
          const t = 1 - p1.age / POINT_LIFETIME;
          const progress = i / pts.length;
          const width = LINE_WIDTH_MAX * t * progress;
          const alpha = t * progress * 0.7;

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(120, 170, 255, ${alpha})`;
          ctx.lineWidth = width;
          ctx.stroke();
        }
      }

      if (mouse.current.x > 0) {
        const sx = smooth.current.x;
        const sy = smooth.current.y;
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, DOT_RADIUS);
        g.addColorStop(0, "rgba(140, 180, 255, 0.6)");
        g.addColorStop(0.6, "rgba(100, 160, 255, 0.15)");
        g.addColorStop(1, "rgba(100, 160, 255, 0)");
        ctx.beginPath();
        ctx.arc(sx, sy, DOT_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(220, 235, 255, 0.9)";
        ctx.fill();
      }

      rafId.current = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", resize);
    rafId.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafId.current);
    };
  }, [resize]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[9999]"
      aria-hidden
    />
  );
}
