// The thin line under a row you swipe on a phone: how much of it you see, and where you are.
// On wider screens the row is an ordinary grid and the line is not there.
import { useEffect, useRef, type RefObject } from "react";

export function Swipe({ row, on }: { row: RefObject<HTMLElement | null>; on?: unknown }) {
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = row.current, b = bar.current;
    if (!el || !b) return;
    const paint = () => {
      const see = Math.min(1, el.clientWidth / el.scrollWidth), at = el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth);
      b.style.width = `${see * 100}%`; b.style.transform = `translateX(${(at * (1 / see - 1) * 100).toFixed(1)}%)`;
    };
    paint();
    el.addEventListener("scroll", paint, { passive: true });
    const ro = new ResizeObserver(paint); ro.observe(el);
    return () => { el.removeEventListener("scroll", paint); ro.disconnect(); };
  }, [row, on]);
  return <div className="swipe wrap" aria-hidden="true"><i><b ref={bar} /></i></div>;
}
