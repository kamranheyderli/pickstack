import { useEffect, useState } from "react";

/** The whole change types in this long at most, however much text changed. */
const MAX_MS = 320;
const CHAR_MS = 14;

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Length of the start `a` and `b` share. */
export function sharedPrefix(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

/**
 * `text` as it should appear on screen when it changes: the part it shares with the previous
 * text stays, and the rest is typed in. The first value appears at once, and so does every
 * change under reduced motion.
 */
export function useRetyped(text: string): { shown: string; typing: boolean } {
  // What is on screen: which text, and how much of it.
  const [screen, setScreen] = useState({ text, length: text.length });

  // In the render where `text` changes, start from the shared part (no flash of the full text).
  const length =
    screen.text === text
      ? screen.length
      : reducedMotion()
        ? text.length
        : sharedPrefix(screen.text, text);

  useEffect(() => {
    if (screen.text === text && screen.length === text.length) return;
    let typed = length;
    if (typed >= text.length) {
      setScreen({ text, length: text.length });
      return;
    }
    // One tick per CHAR_MS; long changes type several characters a tick to finish in MAX_MS.
    const perTick = Math.max(
      1,
      Math.ceil(((text.length - typed) * CHAR_MS) / MAX_MS),
    );
    const timer = setInterval(() => {
      typed = Math.min(typed + perTick, text.length);
      setScreen({ text, length: typed });
      if (typed === text.length) clearInterval(timer);
    }, CHAR_MS);
    return () => clearInterval(timer);
    // Restarts only for a new text; `length` is read once, as the starting point.
  }, [text]);

  return { shown: text.slice(0, length), typing: length < text.length };
}
