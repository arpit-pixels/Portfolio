// Blue AI Shorts Maker: a slot machine of films. Type a brand and pull.
import { useRef, useState, type FormEvent } from "react";
import { Shell } from "../Shell";
import { End, Film, Open, Pin, Say, calm, clamp, seg, smooth, useFrame } from "../kit";

const F = ["ferris-wheel-operator-midnight", "dragon-finally-naps", "pm-talking-pc", "hot-air-balloon-dawn", "pm-ai-drama-cat", "penguin-dad-polar-night", "pm-price-counter", "frog-choir-night-concert", "aquarium-night-diver"];
const IDEA = ["The night shift nobody sees", "A dragon who is just tired", "Your PC has opinions", "First light, one balloon", "Cat court drama", "Dad waits all winter", "It costs how many?", "The pond holds a concert", "Alone with the fish"];

function Machine() {
  const box = useRef<HTMLDivElement>(null), rows = useRef<(HTMLDivElement | null)[]>([]);
  const s = useRef({ pos: [0, 3, 6], v: [0.0012, -0.0009, 0.0015], stop: 0, target: 0, spin: false });
  const [brand, setBrand] = useState(""), [won, setWon] = useState<number | null>(null), [busy, setBusy] = useState(false), turn = useRef(0);
  useFrame(box, (t, dt) => {
    const o = s.current;
    o.pos.forEach((_, r) => {
      if (o.spin) {
        const left = o.stop + r * 420 - t;
        if (left > 0) o.pos[r] += (r % 2 ? -1 : 1) * 0.022 * clamp(left / 700, 0.12, 1) * dt * 0.5;
        else { const g = Math.round((o.pos[r] - o.target) / F.length) * F.length + o.target; o.pos[r] += (g - o.pos[r]) * 0.16; if (r === 2 && left < -500) { o.spin = false; setWon(o.target); setBusy(false); } }
      } else if (won === null && !calm()) o.pos[r] += o.v[r] * dt * 0.4;
      const el = rows.current[r]; if (!el) return;
      const m = ((o.pos[r] % F.length) + F.length) % F.length, ch = el.firstElementChild as HTMLElement, step = ch.offsetHeight + 12;
      el.style.transform = `translate3d(0,${-(m + F.length - 1) * step}px,0)`;
    });
  });
  const pull = (e: FormEvent) => {
    e.preventDefault(); if (busy) return;
    const o = s.current; turn.current++;
    o.target = (brand.trim().length * 5 + turn.current * 4) % F.length; o.stop = performance.now() + 1500; o.spin = true; setWon(null); setBusy(true);
  };
  return (
    <div className="slot fill" ref={box}>
      <div className={"slot-reels" + (won !== null ? " is-won" : "")}>
        {[0, 1, 2].map((r) => <div key={r} className="slot-reel"><div ref={(el) => { rows.current[r] = el; }}>{[...F, ...F, ...F].map((f, i) => <img key={i} src={`/shots/onblue/${f}.jpg`} alt="" />)}</div></div>)}
      </div>
      {won !== null && <div className="slot-won" key={turn.current}><Film src={`/shots/onblue/${F[won]}.mp4`} /><p>{brand.trim() || "Your brand"}: <b>{IDEA[won]}</b></p></div>}
      <form className="slot-form" onSubmit={pull}>
        <input value={brand} onChange={(e) => setBrand(e.target.value)} maxLength={28} placeholder="Any brand" aria-label="Brand name" />
        <button className="btn btn-volt" disabled={busy}>{busy ? "Finding" : "Make a Short"}</button>
      </form>
    </div>
  );
}

const STEPS = ["It scouts.", "It writes.", "It films.", "Strangers judge."];
export default function Page() {
  return (
    <Shell>
      <Open className="slot-open" title={<>A brand in.<br />A <span className="tone">film</span> out.</>} hint="Try the toy version. The real one writes, voices and builds a new film."><Machine /></Open>
      <Pin h={440} className="gates" draw={(p, st) => {
        st.querySelectorAll<HTMLElement>(".gate").forEach((g, i) => {
          const d = i * 1000 + 700 - p * 4300, s = 900 / Math.max(90, 900 + d);
          g.style.visibility = d < -780 ? "hidden" : "visible"; g.style.zIndex = String(50 - i);
          g.style.opacity = String(clamp(1 - d / 3200) * clamp((d + 780) / 300)); g.style.transform = `translate(-50%,-50%) scale(${s})`;
        });
        const f = st.querySelector<HTMLElement>(".gates-film")!, q = smooth(seg(p, 0.86, 1)); f.style.transform = `translate(-50%,-50%) scale(${0.2 + p * 0.25 + q * 0.55})`;
      }}>
        <div className="gates-film"><Film src="/videos/blueai.mp4" /></div>
        {STEPS.map((s) => <div key={s} className="gate"><p className="big">{s}</p></div>)}
      </Pin>
      <Say imgs={F.concat(F).map((f) => `/shots/onblue/${f}.jpg`)} r="9 / 16">{"Would a *twelve* *year* *old* watch it to the end?"}</Say>
      <End id="shorts-maker" role="Skill design, story rules, renderer and the blind reviewers, 2026." link={["Get the skill", "https://github.com/arpityadav-bst/blueai-shorts-maker"]} />
    </Shell>
  );
}
