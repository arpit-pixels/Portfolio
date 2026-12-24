// Four AI channels: a television. Click, scroll or use the arrow keys to zap.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Shell } from "../Shell";
import { clamp, seg, smooth, Draw, Pin, Film, Open, End } from "../kit";
import { Intro, Part, Grid, Proof, List, Drift } from "../story";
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
    <Pin h={210} className="typed" draw={(p, st, t) => {
      const n = Math.round(seg(p, -0.12, 0.4) * W.length), go = smooth(seg(p, 0.6, 0.95));
      const e = st.querySelector<HTMLElement>("p")!; if (e.firstChild!.textContent !== W.slice(0, n)) e.firstChild!.textContent = W.slice(0, n); e.style.opacity = String(1 - seg(p, 0.52, 0.66));
      st.querySelector<HTMLElement>("p i")!.style.opacity = Math.floor(t / 420) % 2 ? "1" : "0";
      st.querySelectorAll<HTMLElement>("img").forEach((m, i) => { const a = i * 0.785 + go * 0.8, d = go * (PHONE ? 16 + (i % 3) * 6 : 26 + (i % 3) * 9); m.style.transform = `translate(-50%,-50%) translate3d(${Math.cos(a) * d}vw,${Math.sin(a) * d * (PHONE ? 1.05 : 0.75)}vh,0) rotate(${(i % 2 ? 1 : -1) * go * 14}deg) scale(${go})`; });
    }}>
      {[...Array(8)].map((_, i) => <img key={i} src={`/c/channels/${["nani1", "block1", "spotlight2", "redpen0", "nani4", "block7", "spotlight5", "redpen9"][i]}.webp`} alt="" />)}
      <p>{" "}<i /></p>
    </Pin>
  );
}

export default function Page() {
  return (
    <Shell>
      <Open className="tv-open" title={<>Four channels.<br />No <span className="tone">crew.</span></>} hint="Click the television to change channel."><TV /></Open>
      <Intro facts={[["My own channels", "Ideas, art, agents and rules"], ["2026", "Publishing now"], ["Four audiences", "Each with its own look"], ["Three reviewers", "Who never saw it being made"]]}>
        What if a whole TV network was one person and a team of agents? I gave four channels a look, a voice and a rulebook. Then I stopped making the videos and started directing them.
      </Intro>
      <Typed />
      <Part title={<>Four worlds that never <span className="tone">mix.</span></>} text="Each channel has its own art, its own voice and one audience. You should know which one you are on with the sound off.">
        <Grid className="films">{CH.map((c, i) => <figure key={c.id} className="pic half" data-rise style={{ "--s": 3, "--d": i } as CSSProperties}><div className="pic-in" style={{ aspectRatio: "9 / 16" }}><Film src={`/shots/channels/${c.id}.mp4`} poster={`/shots/channels/${c.id}.jpg`} /></div><figcaption><b>{c.name}</b> {["Stories a grandmother would tell", "Blocky comedy", "Why things work the way they do", "AI news, marked in red"][i]}</figcaption></figure>)}</Grid>
      </Part>
      <Part side title={<>Two words start <span className="tone">the day.</span></>} text="I type “run today”. The rest happens without me."><List items={[["They pick.", "What is new, matched with what people want."], ["They make.", "Script, art, voice, music."], ["They judge.", "A viewer, a bug hunter and a fact checker, all seeing it for the first time."], ["They schedule.", "And I get a short report."]]} /></Part>
      <Proof items={[["4", "channels"], ["130", "finished episodes across the first three"], ["1", "person"]]} />
      <Drift n={["channels/block", "channels/nani", "channels/spotlight"]} w="120vw" />
      <End id="ai-channels" role="Channel ideas, art direction, agents, review rules and the daily run, 2026." />
    </Shell>
  );
}
