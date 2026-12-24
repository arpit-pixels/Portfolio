// Blue AI Shorts Maker: a slot machine of films. Type a brand and pull.
import { useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Shell } from "../Shell";
import "../../styles/pages/shorts-maker.css";
import { clamp, seg, smooth, calm, rnd, useFrame, Draw, Pin, Film, Open, End } from "../kit";
import { Intro, Part, Grid, List } from "../story";
import { theme } from "../../theme/theme";

// ten of my own films from the studio kit this skill grew out of (tools/shorts-maker-pics.py)
const F = ["ferris-wheel-operator-midnight", "dragon-finally-naps", "pirate-captain-perfect-sailor", "hot-air-balloon-dawn", "comet-every-40-years", "penguin-dad-polar-night", "clock-tower-keeper", "frog-choir-night-concert", "aquarium-night-diver", "dj-last-set-4am"];
const IDEA = ["The night shift nobody sees", "A dragon who is just tired", "The captain who never sleeps", "First light, one balloon", "Back after forty years", "Dad waits all winter", "He never misses a night", "The pond holds a concert", "Alone with the fish", "Last song, lights up"];

// the same sentence twice: every word alike, then a voice that means it. The gap is the pause before the surprise.
const N = 120, FLAT = [...Array(N)].map((_, i) => (i % 10 > 7 ? 0.06 : 0.42 + rnd(i) * 0.08));
const ALIVE = [...Array(N)].map((_, i) => { const x = i / N; if (x > 0.62 && x < 0.71) return 0.03; const word = Math.abs(Math.sin(x * 34 + Math.sin(x * 9) * 2)); return (0.1 + word * (x > 0.71 ? 0.9 * (1.12 - (x - 0.71) * 2) : 0.28 + x * 0.42)) * (0.72 + rnd(i + 40) * 0.28); });
const Wave = ({ d, dull }: { d: number[]; dull?: boolean }) => (
  <div className="sm-wave"><Draw draw={(c, w, h, t) => {
    const at = calm() ? 1 : (t / 5200) % 1.12, s = w / N;
    d.forEach((v, i) => { const on = i / N < at, y = Math.max(3, v * h); c.fillStyle = on ? (dull ? "#a2a29a" : theme().accent) : "rgba(255,255,255,0.16)"; c.fillRect(i * s, (h - y) / 2, Math.max(2, s * 0.5), y); });
  }} /></div>
);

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
        {[0, 1, 2].map((r) => <div key={r} className="slot-reel"><div ref={(el) => { rows.current[r] = el; }}>{[...F, ...F, ...F].map((f, i) => <img key={i} src={`/c/maker/still-${f}.webp`} srcSet={`/c/maker/still-${f}-s.webp 270w, /c/maker/still-${f}.webp 540w`} sizes="15rem" alt="" />)}</div></div>)}
      </div>
      {won !== null && <div className="slot-won" key={turn.current}><Film src={`/c/maker/${F[won]}.mp4`} poster={`/c/maker/${F[won]}.webp`} /><p>{brand.trim() || "Your brand"}: <b>{IDEA[won]}</b></p></div>}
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
      <Open className="slot-open" title={<>A brand in.<br />A <span className="tone">film</span> out.</>} hint="This toy deals one of my older films. The real one makes a new one." link={["Get the skill", "https://github.com/arpityadav-bst/blueai-shorts-maker"]}><Machine /></Open>
      <Intro facts={[["Skill design", "Rules, renderer, reviewers"], ["2026", "Open to use"], ["Any brand", "A name and a number go in"], ["Finished films", "With title and description"]]}>
        Brands ask for more videos. What they need is one that somebody enjoys. This skill finds what people are watching now, writes a story around the product, and films it.
      </Intro>
      <Pin h={330} className="gates" draw={(p, st) => {
        st.querySelectorAll<HTMLElement>(".gate").forEach((g, i) => {
          const d = i * 1000 + 200 - p * 4250, s = 900 / Math.max(90, 900 + d);
          g.style.visibility = d < -780 ? "hidden" : "visible"; g.style.zIndex = String(50 - i);
          g.style.opacity = String(clamp(1 - d / 680) * clamp((d + 420) / 260)); g.style.transform = `translate(-50%,-50%) scale(${s})`;
        });
        const f = st.querySelector<HTMLElement>(".gates-film")!, q = smooth(seg(p, 0.8, 1)); f.style.transform = `translate(-50%,-50%) scale(${0.55 + q * 0.45})`; f.style.opacity = String(seg(p, 0.8, 0.88));
      }}>
        <div className="gates-film"><Film src={`/c/maker/${F[0]}.mp4`} poster={`/c/maker/${F[0]}.webp`} /></div>
        {STEPS.map(([s, w]) => <div key={s} className="gate"><div><p className="big">{s}</p><p className="gate-why">{w}</p></div></div>)}
      </Pin>
      <Part title={<>The voice had <span className="tone">no feeling.</span></>} text="Every word was right, so the check passed it. Then I listened. It was flat, as if nobody meant it.">
        <div className="sm-voice" data-rise><div><p>What passed</p><Wave d={FLAT} dull /></div><div><p>What I kept</p><Wave d={ALIVE} /></div></div>
        <List items={[["Written to be spoken.", "The lines were clipped, like captions. Now they are whole sentences, the way people talk."], ["One pause, in one place.", "Right before the surprise. Everywhere else, it just talks."], ["Chosen by ear.", "I put several voices on the same lines and picked the one I believed."]]} />
      </Part>
      <Part side title={<>Strangers have the <span className="tone">last word.</span></>} text="Fresh agents that never saw the script watch the film cold and say what they think happened. If they got it wrong, the film goes back."><List items={[["Would a 12 year old follow it?", "If not, it is too clever."], ["Does anything look odd?", "A prop that looked like something else was enough."], ["Is every claim true?", "If not, it never ships."]]} /></Part>
      <Part side title={<>It kept telling the <span className="tone">same joke.</span></>} text="One film was easy. Many at once was not: the same kind of person, the same twist, a new title."><List items={[["The readers caught it.", "Most scripts that went back read like another one in the pile."], ["Now it remembers.", "A new idea is checked against the films already made."]]} /></Part>
      <Part title={<>Where it <span className="tone">came from.</span></>} text="Before the skill, I made films with a studio kit. These four are from then, and the skill grew out of that kit. They are here for the range.">
        <Grid className="films">{[7, 2, 4, 8].map((i, k) => <figure key={F[i]} className="pic half" data-rise style={{ "--s": 3, "--d": k } as CSSProperties}><div className="pic-in" style={{ aspectRatio: "9 / 16" }}><Film src={`/c/maker/${F[i]}.mp4`} poster={`/c/maker/${F[i]}.webp`} /></div><figcaption>{IDEA[i]}</figcaption></figure>)}</Grid>
      </Part>
      <End id="shorts-maker" role="Skill design, story rules, renderer and the blind reviewers, 2026." link={["Get the skill", "https://github.com/arpityadav-bst/blueai-shorts-maker"]} />
    </Shell>
  );
}
