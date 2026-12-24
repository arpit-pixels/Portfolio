// Two drawings for the hoichoi case: the three people outside the door, and what to fix first.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { calm } from "../kit";

const Body = ({ x, h, w = 34 }: { x: number; h: number; w?: number }) => <g transform={`translate(${x} ${200 - h})`}><circle cx="0" cy="13" r="13" /><path d={`M${-w / 2} ${h}V${48}a${w / 2} 18 0 0 1 ${w} 0V${h}Z`} /></g>;
const WHO = [
  { name: "The casual viewer", why: "She gets hoichoi free with her phone plan. Why would she pay?", fix: "Give her a reason to start.", art: <Body x={100} h={118} /> },
  { name: "The loyal subscriber", why: "He pays, and still gets asked to pay. He is angry about billing.", fix: "Give him honest billing.", art: <Body x={100} h={134} w={42} /> },
  { name: "The family abroad", why: "They want to pay, but the login code never arrives.", fix: "Give them a way in that works.", art: <><Body x={66} h={130} w={40} /><Body x={134} h={120} w={36} /><Body x={100} h={82} w={28} /></> },
];
/** Three closed doors; the torch goes from one to the next, or to the one you point at. */
export function Doors() {
  const [k, setK] = useState(0), hands = useRef(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (calm()) return;
    let seen = false; const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.3 }); io.observe(box.current!);
    const id = window.setInterval(() => { if (seen && !hands.current) setK((x) => (x + 1) % 3); }, 2800);
    return () => { io.disconnect(); clearInterval(id); };
  }, []);
  return (
    <div data-rise><div className="doors" ref={box}>
      {WHO.map((w, i) => (
        <figure key={w.name} className={i === k ? "is-lit" : ""} onPointerEnter={(e) => { if (e.pointerType === "mouse") { hands.current = true; setK(i); } }} onPointerLeave={() => { hands.current = false; }}>
          <svg viewBox="0 0 200 240" aria-hidden="true">
            <defs><radialGradient id={`torch-${i}`}><stop offset="0" stopColor="#ffe9b8" stopOpacity="0.62" /><stop offset="0.55" stopColor="#ffd48a" stopOpacity="0.2" /><stop offset="1" stopColor="#ffd48a" stopOpacity="0" /></radialGradient></defs>
            <rect className="doors-frame" x="43" y="14" width="114" height="186" rx="3" /><rect className="doors-leaf" x="50" y="21" width="100" height="179" />
            <path className="doors-panel" d="M61 33h34v62H61ZM105 33h34v62h-34ZM61 107h34v78H61ZM105 107h34v78h-34Z" /><circle className="doors-knob" cx="142" cy="116" r="4" />
            <path className="doors-floor" d="M0 200h200" />
            <circle className="doors-light" cx="100" cy="112" r="100" fill={`url(#torch-${i})`} />
            <g className="doors-who">{w.art}</g>
          </svg>
          <figcaption><b>{w.name}</b>{w.why}<em>{w.fix}</em></figcaption>
        </figure>
      ))}
    </div></div>
  );
}

/** Effort along the bottom, impact up the side. Places as in the film. */
const DOTS: [number, number, string, string][] = [[25, 76, "1", "Billing and cancel"], [51, 58, "2", "Free way in, monthly plan"], [70, 26, "3", "Polish the browsing"]];
export const Monday = () => (
  <div className="monday" data-rise role="img" aria-label="Billing and cancelling: least effort, most impact. Then the free way in and the monthly plan. Then polish.">
    <span className="monday-y">More impact</span><span className="monday-x">More effort</span>
    {DOTS.map(([x, y, n, say], i) => <p key={n} className={i ? "" : "is-first"} style={{ left: `${x}%`, bottom: `${y}%` } as CSSProperties}><b>{n}</b><span>{say}</span></p>)}
  </div>
);
