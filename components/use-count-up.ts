"use client";

import { useEffect, useState } from "react";

export function useCountUp(value: number, duration = 800) {
  const [n, setN] = useState(0);

  useEffect(() => {
    const start = performance.now();
    let frame = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const e = 1 - (1 - p) ** 3;
      setN(value * e);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return n;
}
