// 6labs: a floor of players. Touch one and it becomes its model; click and a
// wave converts the whole floor.
import { useRef } from "react";
import { Shell } from "../Shell";
import { Draw, End, Film, Fly, Open, Pin, clamp, seg, smooth, usePointer } from "../kit";

const S = "/shots/sixlabs/", N = 27;
function Floor() {
  const box = useRef<HTMLDivElement>(null), ptr = usePointer(box, true);
  const st = useRef<{ im: [HTMLImageElement, HTMLImageElement][]; v: Map<string, number>; wave: { t: number; x: number; y: number; to: number } | null; was: number }>({ im: [], v: new Map(), wave: null, was: 0 });
  return (
    <div className="fill floor" ref={box}>
      <Draw draw={(c, w, h, t, dt) => {
        const o = st.current, p = ptr.current;
        if (!o.im.length) for (let i = 1; i <= N; i++) { const a = new Image(), b = new Image(); a.src = `${S}h${i}.webp`; b.src = `${S}a${i}.webp`; o.im.push([a, b]); }
        const tw = clamp(w / 6.4, 130, 250), th = tw * 0.58;
        if (p.clicks !== o.was) { const to = o.wave ? 1 - o.wave.to : 1; o.wave = { t, x: p.x, y: p.y, to }; }
        o.was = p.clicks;
        c.fillStyle = "#e9ecf1"; c.fillRect(0, 0, w, h);
        const cols = Math.ceil(w / tw) + 2, rows = Math.ceil(h / (th / 2)) + 4, drift = (t / 60) % th;
        const row0 = Math.floor(t / 60 / th);
        for (let r = -2; r < rows; r++) for (let q = -1; q < cols; q++) {
          const gr = r - row0 * 2, odd = ((gr % 2) + 2) % 2;
          const x = q * tw + (odd ? tw / 2 : 0), y = r * (th / 2) + drift, key = `${q}:${gr}`;
          const near = p.inside && Math.abs(p.x - x) / (tw / 2) + Math.abs(p.y - y) / (th / 2) < 1;
          let goal = o.v.get(key + "g") ?? 0;
          if (near) goal = 1;
          if (o.wave && Math.hypot(x - o.wave.x, y - o.wave.y) < (t - o.wave.t) * 1.1) { if (o.v.get(key + "w") !== o.wave.t) { goal = o.wave.to; o.v.set(key + "w", o.wave.t); } }
          o.v.set(key + "g", goal);
          const v = (o.v.get(key) ?? 0) + (goal - (o.v.get(key) ?? 0)) * Math.min(1, dt / 130); o.v.set(key, v);
          const flash = Math.sin(clamp(v) * Math.PI), lift = (near ? 14 : 0) + flash * 26, g = 7;
          const dia = (yy: number) => { c.beginPath(); c.moveTo(x, yy - th / 2 + g); c.lineTo(x + tw / 2 - g * 1.6, yy); c.lineTo(x, yy + th / 2 - g); c.lineTo(x - tw / 2 + g * 1.6, yy); c.closePath(); };
          c.fillStyle = flash > 0.05 ? "rgba(26,109,255,.35)" : "#cfd5de"; dia(y + 8); c.fill();
          c.fillStyle = flash > 0.05 ? `rgb(${255 - flash * 229},${255 - flash * 146},255)` : v > 0.5 ? "#dbe9ff" : "#fff"; dia(y - lift); c.fill();
          const pair = o.im[((q * 7 + gr * 11) % N + N) % N], s = tw * 0.62;
          c.globalAlpha = 1 - v; if (v < 0.99 && pair[0].naturalWidth) c.drawImage(pair[0], x - s / 2, y - lift - s * 0.8, s, s);
          c.globalAlpha = v; if (v > 0.01 && pair[1].naturalWidth) c.drawImage(pair[1], x - s / 2, y - lift - s * 0.8, s, s);
          c.globalAlpha = 1;
        }
        if (o.v.size > 9000) o.v.clear();
      }} />
    </div>
  );
}

// image models could not hold the grid straight. Code could.
function Bend() {
  const k = useRef(0);
  return (
    <Pin h={360} className="bend" draw={(p, st) => {
      k.current = 1 - smooth(seg(p, 0.42, 0.62));
      st.querySelector<HTMLElement>(".bend-a")!.style.opacity = String(1 - seg(p, 0.36, 0.44));
      st.querySelector<HTMLElement>(".bend-b")!.style.opacity = String(seg(p, 0.6, 0.68));
    }}>
      <Draw draw={(c, w, h, t) => {
        const q = k.current, tw = Math.max(90, w / 11), th = tw * 0.58, f = (x: number, y: number) => [x + Math.sin(y / 70 + t / 700) * 34 * q + Math.sin(x / 50) * 22 * q, y + Math.cos(x / 85 + t / 900) * 36 * q + Math.sin((x + y) / 40) * 13 * q];
        for (let r = -1; r < h / (th / 2) + 2; r++) for (let i = -1; i < w / tw + 1; i++) {
          const x = i * tw + (r % 2 ? tw / 2 : 0), y = r * th / 2, g = 5, pts = [[x, y - th / 2 + g], [x + tw / 2 - g * 1.6, y], [x, y + th / 2 - g], [x - tw / 2 + g * 1.6, y]].map(([a, b]) => f(a, b));
          c.beginPath(); pts.forEach(([a, b], n) => (n ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath();
          const lit = Math.sin(i * 2.1 + r * 1.3 + t / 800) * 0.5 + 0.5; c.fillStyle = q > 0.02 ? `rgba(255,${90 - q * 20},78,${0.08 + lit * 0.16})` : `rgba(26,109,255,${0.18 + lit * 0.5})`; c.fill();
          c.strokeStyle = q > 0.02 ? "rgba(255,100,84,.75)" : "rgba(150,196,255,.8)"; c.lineWidth = 1.5; c.stroke();
        }
      }} />
      <p className="big bend-a">AI kept bending the floor.</p><p className="big bend-b">So I drew it in code.</p>
    </Pin>
  );
}

export default function Page() {
  return (
    <Shell solid>
      <Open className="on-light" title={<>Touch a player.<br />Make a model.</>} hint="Then click, and convert everyone."><Floor /></Open>
      <Bend />
      <Fly title="Eight ways to draw an AI." items={[1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ src: `${S}s${i}.webp`, w: 26, r: "1 / 1" }))} h={420} />
      <Pin h={260} className="grow" draw={(p, st) => { const e = st.querySelector<HTMLElement>("video")!; e.style.transform = `scale(${0.4 + 0.6 * smooth(seg(p, 0, 0.7))})`; e.style.borderRadius = `${(1 - seg(p, 0.4, 0.7)) * 3}rem`; }}><Film src="/hero/sixlabs.mp4" /></Pin>
      <End id="sixlabs" role="Concept, art direction, WebGL floor and front end, 2026." link={["Open the live site", "https://sixlabs-screen-library.vercel.app/6labs-fullview"]} />
    </Shell>
  );
}
