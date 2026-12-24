"use client";

import { useEffect, useRef } from "react";

const DURATION_MS = 800;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

interface CounterProps {
  value: number;
  /** Digits after the point. */
  decimals?: number;
  className?: string;
}

/**
 * A number that counts up from zero the first time it scrolls into view. The
 * markup always holds the final value, so it reads right without JS, under
 * reduced motion and to screen readers (which get it once, not every frame).
 */
export function Counter({ value, decimals = 0, className }: CounterProps) {
  const shown = useRef<HTMLSpanElement>(null);
  const final = value.toFixed(decimals);

  useEffect(() => {
    const el = shown.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (matchMedia(REDUCED_MOTION).matches) return;

    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      let start: number | undefined;
      const tick = (time: number) => {
        start ??= time;
        const progress = Math.min((time - start) / DURATION_MS, 1);
        const eased = 1 - (1 - progress) ** 3;
        el.textContent = progress < 1 ? (value * eased).toFixed(decimals) : final;
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, decimals, final]);

  return (
    <span className={className}>
      <span className="sr-only">{final}</span>
      <span aria-hidden="true" ref={shown} className="tabular-nums">
        {final}
      </span>
    </span>
  );
}
