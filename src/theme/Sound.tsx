// The sound button and its volume. It looks on whenever music is wanted, also in the
// moment before a new visitor's first click, when browsers do not let it play yet.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { tapped } from "../phone";
import { beat, setVolume, toggleMusic, useSound } from "./music";

export function Sound() {
  const { want, on, volume } = useSound(), v = want ? Math.round(volume * 100) : 0;
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null);
  // on a touch screen there is no hover: a press shows the volume until the next press elsewhere
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!box.current!.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [open]);
  // while music plays the button keeps time, so whoever wants it off sees at once where it comes from:
  // a ring leaves it every second beat, and its two sound waves light up one after the other
  const ring = useRef<HTMLElement>(null), waves = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!on || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = ring.current!, w = [...waves.current!.children] as SVGPathElement[]; let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const b = beat(), two = b < 0 ? 1 : (b % 2) / 2, go = 1 - (1 - two) ** 2.2;
      r.style.transform = `scale(${(1 + 0.55 * go).toFixed(3)})`; r.style.opacity = (0.75 * (1 - two) ** 1.4).toFixed(3);
      w.forEach((p, k) => { const d = b < 0 ? 1 : (b + 1 - k * 0.22) % 1; const o = (0.3 + 0.7 * (1 - d) ** 1.3).toFixed(1); if (p.style.opacity !== o) p.style.opacity = o; });   // in steps nobody can see, not a new picture every frame
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); r.style.opacity = "0"; w.forEach((p) => { p.style.opacity = ""; }); };
  }, [on]);
  return (
    <div className={"snd" + (open ? " is-open" : "")} ref={box}>
      <i className="sound-ring" ref={ring} aria-hidden="true" />
      <button type="button" className={"sound" + (want ? " is-on" : "") + (on ? " is-live" : "")} aria-pressed={want} aria-label="Music" onClick={() => { toggleMusic(); if (!matchMedia("(hover: hover)").matches) setOpen(true); }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path fill="currentColor" stroke="none" d="M4 8.4h2.5l4.2-3.7c.9-.8 2.2-.2 2.2 1v12.6c0 1.2-1.3 1.8-2.2 1l-4.2-3.7H4c-1 0-1.8-.8-1.8-1.8v-3.6c0-1 .8-1.8 1.8-1.8Z" />
          <g ref={waves}>{want && <><path d="M16.2 9.2a4.2 4.2 0 0 1 0 5.6" /><path d="M19 6.3a8.1 8.1 0 0 1 0 11.4" /></>}</g>
          {!want && <path d="m16.4 9.4 5.2 5.2m0-5.2-5.2 5.2" />}
        </svg>
      </button>
      <div className="vol">
        <input type="range" min={0} max={100} step={1} value={v} aria-label="Volume" style={{ "--v": v + "%" } as CSSProperties} onChange={(e) => setVolume(+e.target.value / 100)} />
        <span aria-hidden="true">{v}%</span>
        {want && !on && <p>{tapped("Plays from your first click")}</p>}
      </div>
    </div>
  );
}
