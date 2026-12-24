// A rule turned into a check: seven buttons are measured one by one, the thin one fails, and it gets fixed.
import { useEffect, useRef, useState } from "react";
import { calm } from "../kit";

const ICONS = ["M4 6h16M4 12h16M4 18h10", "M12 5v14M5 12h14", "M8 4v16M16 4v16", "M5 12l5 5L19 7", "M12 4a8 8 0 1 0 8 8M12 8v4l3 2", "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4", "M6 6l12 12M18 6 6 18"];
const BAD = 4, N = ICONS.length;

export function Check() {
  const [k, setK] = useState(0), [fixed, setFixed] = useState(false), box = useRef<HTMLDivElement>(null), timers = useRef<number[]>([]);
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const run = () => {
    stop(); setFixed(false); setK(0);
    const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
    for (let i = 1; i <= BAD + 1; i++) later(i * 380, () => setK(i));   // it stops at the one that fails
    const t = (BAD + 1) * 380 + 2200; later(t, () => setFixed(true));
    for (let i = BAD + 2; i <= N; i++) later(t + (i - BAD - 1) * 380, () => setK(i));
  };
  useEffect(() => {
    if (calm()) { setK(N); setFixed(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); run(); } }, { threshold: 0.6 }); io.observe(box.current!);
    return () => { io.disconnect(); stop(); };
  }, []);
  const failed = k === BAD + 1 && !fixed, done = k === N;
  return (
    <div className="da-check" ref={box} data-rise>
      <div className="da-bar" aria-hidden="true">{ICONS.map((d, i) => {
        const bad = i === BAD && !fixed;
        return <span key={d} className={i >= k ? "" : bad ? "is-bad" : "is-ok"}><i className={bad ? "is-thin" : ""}><svg viewBox="0 0 24 24"><path d={d} /></svg></i></span>;
      })}</div>
      <p className="da-says" role="status"><b className={failed ? "is-bad" : done ? "is-ok" : ""}>{failed ? "Failed." : done ? "Passed." : "Measuring."}</b> {failed ? "This one is too thin to hit." : done ? "Every button is easy to hit." : "Is every button wide enough to hit?"}</p>
      <button className="btn btn-ghost" onClick={run}>Run it again</button>
    </div>
  );
}
