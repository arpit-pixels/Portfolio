// Blue AI Shorts Maker: a slot machine of films. Type a brand and pull.
import { useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Shell } from "../Shell";
import { clamp, seg, smooth, calm, useFrame, Pin, Film, Open, End } from "../kit";
import { Intro, Part, Grid, List } from "../story";

const F = ["ferris-wheel-operator-midnight", "dragon-finally-naps", "pm-talking-pc", "hot-air-balloon-dawn", "pm-ai-drama-cat", "penguin-dad-polar-night", "pm-price-counter", "frog-choir-night-concert", "aquarium-night-diver"];
const IDEA = ["The night shift nobody sees", "A dragon who is just tired", "Your PC has opinions", "First light, one balloon", "Cat court drama", "Dad waits all winter", "It costs how many?", "The pond holds a concert", "Alone with the fish"];

function Machine() {
  const box = useRef<HTMLDivElement>(null), rows = useRef<(HTMLDivElement | null)[]>([]);
  const s = useRef({ pos: [0, 3.5, 7], v: [0.0011, 0.0011, 0.0011], stop: 0, target: 0, spin: false });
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

const STEPS = [["It scouts.", "It watches what works now, frame by frame, with the sound on."], ["It writes.", "The product sits inside the story, not after it."], ["It films.", "Characters, camera and voice, built in code."], ["Strangers judge.", "Fresh readers who never saw the script."]];
export default function Page() {
  return (
    <Shell>
      <Open className="slot-open" title={<>A brand in.<br />A <span className="tone">film</span> out.</>} hint="Try the toy version. The real one writes, voices and builds a new film." link={["Get the skill", "https://github.com/arpityadav-bst/blueai-shorts-maker"]}><Machine /></Open>
      <Intro facts={[["Skill design", "Rules, renderer, reviewers"], ["2026", "Open to use"], ["Any brand", "A name and a number go in"], ["Finished films", "With title and description"]]}>
        Brands ask for ten videos. What they need is one that somebody finishes. This skill finds what people are watching now, writes a story around the product, and films it.
      </Intro>
      <Pin h={330} className="gates" draw={(p, st) => {
        st.querySelectorAll<HTMLElement>(".gate").forEach((g, i) => {
          const d = i * 1000 + 200 - p * 4250, s = 900 / Math.max(90, 900 + d);
          g.style.visibility = d < -780 ? "hidden" : "visible"; g.style.zIndex = String(50 - i);
          g.style.opacity = String(clamp(1 - d / 680) * clamp((d + 420) / 260)); g.style.transform = `translate(-50%,-50%) scale(${s})`;
        });
        const f = st.querySelector<HTMLElement>(".gates-film")!, q = smooth(seg(p, 0.8, 1)); f.style.transform = `translate(-50%,-50%) scale(${0.55 + q * 0.45})`; f.style.opacity = String(seg(p, 0.8, 0.88));
      }}>
        <div className="gates-film"><Film src="/videos/blueai.mp4" /></div>
        {STEPS.map(([s, w]) => <div key={s} className="gate"><div><p className="big">{s}</p><p className="gate-why">{w}</p></div></div>)}
      </Pin>
      <Part title={<>Different worlds, <span className="tone">same maker.</span></>} text="It picks the look that suits the idea, not the one it used yesterday.">
        <Grid className="films">{[0, 1, 3, 5].map((i) => <figure key={F[i]} className="pic half" data-rise style={{ "--s": 3, "--d": i % 4 } as CSSProperties}><div className="pic-in" style={{ aspectRatio: "9 / 16" }}><Film src={`/shots/onblue/${F[i]}.mp4`} poster={`/shots/onblue/${F[i]}.jpg`} /></div><figcaption>{IDEA[i]}</figcaption></figure>)}</Grid>
      </Part>
      <Part side title={<>Strangers have the <span className="tone">last word.</span></>} text="Fresh agents that never saw the script watch the film cold. If they get lost or bored, it goes back."><List items={[["Would a 12 year old follow it?", "If not, it is too clever."], ["Would you watch to the end?", "If not, the start is wrong."], ["Is every claim true?", "If not, it never ships."]]} /></Part>
      <Part side title={<>It kept telling the <span className="tone">same joke.</span></>} text="One film was easy. A whole order was not: the same kind of person, the same twist, a new title."><List items={[["53 scripts sent back.", "Mostly because two of them read like the same video."], ["28 films sent back.", "A prop that looked like something else was enough."], ["Now it remembers.", "A new idea is checked against the films already made."]]} /></Part>
      <End id="shorts-maker" role="Skill design, story rules, renderer and the blind reviewers, 2026." link={["Get the skill", "https://github.com/arpityadav-bst/blueai-shorts-maker"]} />
    </Shell>
  );
}
