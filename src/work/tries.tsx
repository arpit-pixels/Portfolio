// The versions that did not make it, and the one that did. One large frame, a list to
// walk through beside it; on a phone, a row of cards to swipe.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PHONE } from "../phone";
import { calm, clamp, useFrame, usePointer } from "./kit";
import { Img, Row } from "./story";

export type Try = { n: string; name: string; why: ReactNode; won?: boolean; at?: string };

export function Tries({ items, r = "16 / 10" }: { items: Try[]; r?: string }) {
  const [k, setK] = useState(0), hands = useRef(false), box = useRef<HTMLDivElement>(null);
  // it walks through by itself while in sight, until somebody picks one
  useEffect(() => {
    if (PHONE || calm()) return;
    let seen = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.5 }); io.observe(box.current!);
    const id = window.setInterval(() => { if (seen && !hands.current) setK((x) => (x + 1) % items.length); }, 3600);
    return () => { io.disconnect(); clearInterval(id); };
  }, [items.length]);
  if (PHONE) return <Row>{items.map((t) => <figure key={t.n} className="try-card"><div style={{ aspectRatio: r, "--at": t.at } as CSSProperties}><Img n={t.n} alt={t.name} wide="80vw" /></div><figcaption><b className={t.won ? "tone" : ""}>{t.name}</b><p>{t.why}</p></figcaption></figure>)}</Row>;
  const pick = (i: number) => { hands.current = true; setK(i); };
  return (
    <div className="tries" ref={box} data-rise>
      <div className="tries-list">{items.map((t, i) => <button key={t.n} className={(i === k ? "is-on" : "") + (t.won ? " won-it" : "")} aria-pressed={i === k} onClick={() => pick(i)} onPointerEnter={() => pick(i)}><b>{t.name}</b><span>{t.why}</span></button>)}</div>
      <div className="tries-frame" style={{ aspectRatio: r }}>{items.map((t, i) => <span key={t.n} className={i === k ? "is-on" : ""} style={{ "--at": t.at } as CSSProperties}><Img n={t.n} alt={i === k ? t.name : ""} wide="62vw" /></span>)}</div>
    </div>
  );
}

/** Sixteen screens, judged side by side twice. */
export const Score = ({ rows }: { rows: [string, number][] }) => <div className="score" data-rise>{rows.map(([says, won]) => <div key={says}><p>{says}</p><div role="img" aria-label={`${won} of 16 went to the new design`}>{[...Array(16)].map((_, i) => <i key={i} className={i < won ? "is-new" : ""} style={{ "--d": i } as CSSProperties} />)}</div><strong>{won} of 16</strong></div>)}</div>;

/** The ring on the onBlue homepage: add films, and each one in front of you gets smaller. */
export function RingLab({ films }: { films: string[] }) {
  const [n, setN] = useState(18), box = useRef<HTMLDivElement>(null), drum = useRef<HTMLDivElement>(null), ptr = usePointer(box), s = useRef({ a: 0, v: 0.06, x: 0, held: false });
  useFrame(box, (_, dt) => {
    const o = s.current, p = ptr.current;
    if (p.down) { if (o.held) o.v = clamp((p.x - o.x) * -0.05, -3, 3); o.held = true; o.x = p.x; } else { o.held = false; o.v += (0.06 - o.v) * 0.03; }
    o.a += o.v * (dt / 16); drum.current!.style.transform = `translateZ(var(--back)) rotateY(${o.a.toFixed(3)}deg)`;
  });
  return (
    <div className="lab" data-rise>
      <div className="lab-room" ref={box} style={{ "--n": n } as CSSProperties}>
        <div className="lab-drum" ref={drum}>{[...Array(30)].map((_, i) => <img key={i} src={`/shots/onblue/${films[(i * 7) % films.length]}.jpg`} alt="" style={{ transform: `rotateY(${(i * 360) / n}deg) translateZ(calc(var(--rr) * -1))`, opacity: i < n ? 1 : 0 }} draggable={false} decoding="async" loading="lazy" />)}</div>
      </div>
      <div className="lab-pick" role="group" aria-label="Films in the ring">{[18, 24, 30].map((x) => <button key={x} className={x === n ? "is-on" : ""} aria-pressed={x === n} onClick={() => setN(x)}>{x} films</button>)}</div>
    </div>
  );
}
