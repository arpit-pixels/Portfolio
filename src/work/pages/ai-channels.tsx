// Four AI channels: a television. Click, scroll or use the arrow keys to zap.
import { useEffect, useRef, useState } from "react";
import { Shell } from "../Shell";
import { Draw, End, Film, Open, Pin, clamp, seg, smooth } from "../kit";
import { PHONE } from "../../phone";

const CH = [
  { id: "nani", name: "Nani Ne Kaha", c: "#e9a13b" }, { id: "block", name: "Block Masti", c: "#48c2a0" },
  { id: "spotlight", name: "Spotlight Soch", c: "#7f7bff" }, { id: "redpen", name: "Red Pen Lab", c: "#ff5a4e" },
];
function TV() {
  const [ch, setCh] = useState(0), hiss = useRef(0);
  const zap = (d: number) => { hiss.current = performance.now(); setCh((c) => (c + d + 4) % 4); };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (window.scrollY < window.innerHeight * 0.6 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) zap(e.key === "ArrowRight" ? 1 : -1); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  return (
    <div className="tv-room fill" style={{ ["--c" as string]: CH[ch].c }}>
      <i className="tv-glow" />
      <button className="tv" onClick={() => zap(1)} aria-label={`Now on ${CH[ch].name}. Next channel`}>
        <span className="tv-screen">
          <Film key={ch} src={`/shots/channels/${CH[ch].id}.mp4`} />
          <Draw draw={(c, w, h, t) => {
            const a = clamp(1 - (t - hiss.current - 160) / 260); if (a <= 0 || !hiss.current) return;
            c.globalAlpha = a; for (let y = 0; y < h; y += 5) for (let x = 0; x < w; x += 5) { const v = Math.random() * 235; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x, y, 5, 5); }
          }} />
        </span>
      </button>
      <div className="tv-nav">{CH.map((c, i) => <button key={c.id} className={i === ch ? "is-on" : ""} onClick={() => { if (i !== ch) { hiss.current = performance.now(); setCh(i); } }}>{c.name}</button>)}</div>
    </div>
  );
}

// the whole production meeting
function Typed() {
  const W = "run today";
  return (
    <Pin h={300} className="typed" draw={(p, st, t) => {
      const n = Math.round(seg(p, 0.05, 0.5) * W.length), go = smooth(seg(p, 0.58, 0.95));
      const e = st.querySelector<HTMLElement>("p")!; if (e.firstChild!.textContent !== W.slice(0, n)) e.firstChild!.textContent = W.slice(0, n); e.style.opacity = String(1 - seg(p, 0.62, 0.75));
      st.querySelector<HTMLElement>("p i")!.style.opacity = Math.floor(t / 420) % 2 ? "1" : "0";
      st.querySelectorAll<HTMLElement>("img").forEach((m, i) => { const a = i * 0.785 + go * 0.8, d = go * (PHONE ? 16 + (i % 3) * 6 : 26 + (i % 3) * 9); m.style.transform = `translate(-50%,-50%) translate3d(${Math.cos(a) * d}vw,${Math.sin(a) * d * (PHONE ? 1.05 : 0.75)}vh,0) rotate(${(i % 2 ? 1 : -1) * go * 14}deg) scale(${go})`; });
    }}>
      {[...Array(8)].map((_, i) => <img key={i} src={["/shots/channels/nani.jpg", "/shots/channels/block.jpg", "/shots/channels/spotlight.jpg", "/shots/channels/redpen.jpg", "/videos/ramayan.jpg", "/videos/blockmasti.jpg"][i % 6]} alt="" />)}
      <p>{" "}<i /></p>
    </Pin>
  );
}

export default function Page() {
  return (
    <Shell>
      <Open className="tv-open" title={<>Four channels.<br />No <span className="tone">crew.</span></>} hint="Click the television to change channel."><TV /></Open>
      <Typed />
      <Pin h={360} className="wall4" draw={(p, st) => {
        st.querySelectorAll<HTMLElement>(".w4").forEach((e, i) => {
          const k = smooth(seg(p, -0.12 + i * 0.13, 0.2 + i * 0.13)), x = PHONE ? (i % 2) - 0.5 : i - 1.5;
          e.style.opacity = String(k); e.style.transform = `perspective(1400px) translate3d(0,${(1 - k) * 60}vh,0) rotateY(${x * -13}deg) rotateX(${(1 - k) * 50}deg)`;
        });
      }}>
        <div className="w4-row">{CH.map((c, i) => <figure key={c.id} className="w4"><Film src={`/shots/channels/${c.id}.mp4`} /><figcaption>{["It picks.", "It makes.", "It judges.", "It schedules."][i]}</figcaption></figure>)}</div>
      </Pin>
      <End id="ai-channels" role="Channel ideas, art direction, agents, review rules and the daily run, 2026." />
    </Shell>
  );
}
