// Four AI channels: one stage. Each channel brings its own colour and pushes the last one off.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { calm, useFrame } from "../kit";
import { lite, tapped } from "../../phone";

export const CHANNELS = [
  { id: "nani", url: "https://www.youtube.com/@naninekaha.kahani", name: "Nani Ne Kaha", line: "Why things happen, told by a grandmother", c: "#8a4a10", hi: "#ffc864" }, { id: "block", url: "https://www.youtube.com/@blockmastihindi", name: "Block Masti", line: "Comedy in a city of blocks", c: "#0d6a4d", hi: "#8ef0b8" },
  { id: "spotlight", url: "https://www.youtube.com/@spotlightsochhindi", name: "Spotlight Soch", line: "One surprising number at a time", c: "#2b2a7c", hi: "#b9b6ff" }, { id: "redpen", url: "https://www.youtube.com/@RedPenLab", name: "Red Pen Lab", line: "AI news, marked in red", c: "#8d1f17", hi: "#ffab9f" },
];
const STAY = 5200;
export function Channels() {
  const [on, setOn] = useState(0), box = useRef<HTMLDivElement>(null), next = useRef(0), from = useRef<number | null>(null), films = useRef<(HTMLVideoElement | null)[]>([]);
  const go = (i: number) => { next.current = performance.now() + STAY * 1.6; setOn(((i % 4) + 4) % 4); };
  useFrame(box, (t) => { if (!next.current) next.current = t + STAY; if (t > next.current && !calm()) { next.current = t + STAY; setOn((n) => (n + 1) % 4); } });
  // only the film in front, and the one after it, are running
  useEffect(() => { films.current.forEach((v, i) => { if (!v) return; const k = (i - on + 4) % 4; if (k === 0) { v.play().catch(() => {}); } else v.pause(); }); }, [on]);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { const v = box.current?.querySelector<HTMLVideoElement>("[data-k='0'] video"); if (e.isIntersecting) v?.play().catch(() => {}); else films.current.forEach((f) => f?.pause()); }); io.observe(box.current!);
    const key = (e: KeyboardEvent) => { if (window.scrollY > innerHeight * 0.6) return; if (e.key === "ArrowRight") setOn((n) => { next.current = performance.now() + STAY; return (n + 1) % 4; }); if (e.key === "ArrowLeft") setOn((n) => { next.current = performance.now() + STAY; return (n + 3) % 4; }); };
    window.addEventListener("keydown", key); return () => { io.disconnect(); window.removeEventListener("keydown", key); };
  }, []);
  return (
    <div className="chan fill" ref={box} style={{ "--hi": CHANNELS[on].hi } as CSSProperties} onPointerDown={(e) => { from.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - (from.current ?? e.clientX); from.current = null; if (Math.abs(d) > 40) go(on + (d < 0 ? 1 : -1)); }}>
      {CHANNELS.map((c, i) => <i key={c.id} className="chan-c" style={{ background: c.c, opacity: i === on ? 1 : 0 }} />)}
      {CHANNELS.map((c, i) => <button key={c.id} className="chan-film" data-k={(i - on + 4) % 4} onClick={() => i !== on && go(i)} tabIndex={i === on ? -1 : 0} aria-label={`Show ${c.name}`}>
        <video ref={(v) => { films.current[i] = v; }} src={lite(`/shots/channels/${c.id}.mp4`)} poster={lite(`/shots/channels/${c.id}.jpg`)} muted loop playsInline preload={i === 0 ? "auto" : "metadata"} />
      </button>)}
      <div className="chan-nav">{CHANNELS.map((c, i) => <button key={c.id} className={i === on ? "is-on" : ""} onClick={() => go(i)}><b>{c.name}</b><span>{c.line}</span></button>)}</div>
    </div>
  );
}
export const channelsHint = tapped("Click a channel to change it.");
