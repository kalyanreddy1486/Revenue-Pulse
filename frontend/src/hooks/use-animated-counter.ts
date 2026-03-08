"use client";

import { useEffect, useState } from "react";

export function useAnimatedCounter(end: number, duration = 2000) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (end === 0) {
      const tid = setTimeout(() => setValue(0), 0);
      return () => clearTimeout(tid);
    }

    let raf: number;
    let startTime = 0;

    const tick = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setValue(eased * end);

      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [end, duration]);

  return value;
}
