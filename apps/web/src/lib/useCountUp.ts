import { useEffect, useRef, useState, type RefObject } from "react";

const DURATION_MS = 900;

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Counts from 0 up to `target` once the element scrolls into view, easing out. Shows `target`
 * at once under reduced motion or where IntersectionObserver is missing.
 */
export function useCountUp<T extends Element>(
  target: number,
): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [value, setValue] = useState(() =>
    reducedMotion() || typeof IntersectionObserver === "undefined" ? target : 0,
  );

  useEffect(() => {
    const element = ref.current;
    if (!element || value === target) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / DURATION_MS, 1);
        setValue(Math.round(target * (1 - (1 - progress) ** 3)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
    // Runs once: the count starts from the first render's value.
  }, [target]);

  return [ref, value];
}
